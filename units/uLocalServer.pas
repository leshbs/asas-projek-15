unit uLocalServer;

{$mode objfpc}{$H+}

interface

uses
  Classes, SysUtils;

const
  LocalServerPort = 8765;

function StartLocalGameServer(out ErrorMessage: string): Boolean;
procedure StopLocalGameServer;
function IsLocalGameServerActive: Boolean;
function GetGameUrl(const SessionId: string): string;
procedure BeginBridgeSession(const SessionId: string);
procedure EndBridgeSession;
procedure UpdateBridgeStatus(const JsonText: string);
function TakeGameEvent(out EventName, QuestId: string): Boolean;

implementation

uses
  SyncObjs, fphttpserver, httpdefs, fpjson, jsonparser, uGameSession;

type
  TExposedHTTPServer = class(TFPHTTPServer)
  public
    property Address;
  end;

  TLocalGameServer = class;

  TServerThread = class(TThread)
  private
    FOwner: TLocalGameServer;
  protected
    procedure Execute; override;
  public
    constructor Create(const AOwner: TLocalGameServer);
  end;

  TServerState = (ssStopped, ssStarting, ssRunning, ssFailed);

  TLocalGameServer = class
  private
    FServer: TExposedHTTPServer;
    FServerThread: TServerThread;
    FLock: TCriticalSection;
    FEvents: TStringList;
    FSessionId: string;
    FStatus: string;
    FPort: Word;
    FState: TServerState;
    FStartError: string;
    procedure CreateHttpServer;
    procedure RunServer;
    procedure SetState(const AState: TServerState; const AError: string = '');
    procedure AcceptIdle(Sender: TObject);
    procedure HandleRequest(Sender: TObject;
      var ARequest: TFPHTTPConnectionRequest;
      var AResponse: TFPHTTPConnectionResponse);
    procedure RespondJson(var AResponse: TFPHTTPConnectionResponse;
      const StatusCode: Integer; const JsonText: string);
    procedure ServeGameFile(const RequestPath: string;
      var AResponse: TFPHTTPConnectionResponse);
  public
    constructor Create;
    destructor Destroy; override;
    function Start(out ErrorMessage: string): Boolean;
    procedure Stop;
    function IsActive: Boolean;
    function Port: Word;
  end;

var
  GameServer: TLocalGameServer = nil;

function GetGamesDirectory: string;
begin
  Result := IncludeTrailingPathDelimiter(ExtractFilePath(ParamStr(0))) + 'games';
end;

function GetMimeType(const FileName: string): string;
var
  Extension: string;
begin
  Extension := LowerCase(ExtractFileExt(FileName));
  if Extension = '.html' then Result := 'text/html; charset=utf-8'
  else if Extension = '.css' then Result := 'text/css; charset=utf-8'
  else if Extension = '.js' then Result := 'application/javascript; charset=utf-8'
  else if Extension = '.json' then Result := 'application/json; charset=utf-8'
  else if Extension = '.png' then Result := 'image/png'
  else if (Extension = '.jpg') or (Extension = '.jpeg') then Result := 'image/jpeg'
  else if Extension = '.svg' then Result := 'image/svg+xml'
  else if Extension = '.mp3' then Result := 'audio/mpeg'
  else Result := 'application/octet-stream';
end;

constructor TLocalGameServer.Create;
begin
  inherited Create;
  FLock := TCriticalSection.Create;
  FEvents := TStringList.Create;
  CreateHttpServer;
  FState := ssStopped;
end;

procedure TLocalGameServer.CreateHttpServer;
begin
  FServer := TExposedHTTPServer.Create(nil);
  FServer.Address := '127.0.0.1';
  FPort := LocalServerPort;
  FServer.Port := FPort;
  // This makes the accept loop wake up regularly so it can stop cleanly.
  FServer.AcceptIdleTimeout := 100;
  FServer.OnAcceptIdle := @AcceptIdle;
  FServer.Threaded := True;
  FServer.OnRequest := @HandleRequest;
end;

destructor TLocalGameServer.Destroy;
begin
  Stop;
  FServer.Free;
  FEvents.Free;
  FLock.Free;
  inherited Destroy;
end;

constructor TServerThread.Create(const AOwner: TLocalGameServer);
begin
  inherited Create(True);
  FreeOnTerminate := False;
  FOwner := AOwner;
end;

procedure TServerThread.Execute;
begin
  if not Terminated then
    FOwner.RunServer;
end;

procedure TLocalGameServer.SetState(const AState: TServerState;
  const AError: string);
begin
  FLock.Acquire;
  try
    FState := AState;
    FStartError := AError;
  finally
    FLock.Release;
  end;
end;

procedure TLocalGameServer.AcceptIdle(Sender: TObject);
begin
  if Assigned(FServerThread) and FServerThread.Terminated then
    FServer.Active := False
  else
    SetState(ssRunning);
end;

procedure TLocalGameServer.RunServer;
var
  CandidatePort: Word;
  LastError: string;
begin
  LastError := '';
  for CandidatePort := LocalServerPort to LocalServerPort + 9 do
  begin
    if Assigned(FServerThread) and FServerThread.Terminated then
      Exit;

    try
      FServer.Port := CandidatePort;
      FLock.Acquire;
      try
        FPort := CandidatePort;
      finally
        FLock.Release;
      end;

      // Active := True enters a blocking accept loop. This method is only
      // called from TServerThread, never from the Lazarus UI thread.
      FServer.Active := True;
      SetState(ssStopped);
      Exit;
    except
      on E: Exception do
      begin
        LastError := E.Message;
        // SetActive can leave its internal socket allocated after a bind
        // failure. Recreate the component before trying the next port.
        FreeAndNil(FServer);
        CreateHttpServer;
      end;
    end;
  end;

  SetState(ssFailed, 'Server lokal gagal dimulai: ' + LastError);
end;

function TLocalGameServer.Start(out ErrorMessage: string): Boolean;
begin
  ErrorMessage := '';
  FLock.Acquire;
  try
    if FState in [ssStarting, ssRunning] then
      Exit(True);

    if Assigned(FServerThread) then
    begin
      ErrorMessage := FStartError;
      if ErrorMessage = '' then
        ErrorMessage := 'Server lokal masih berhenti.';
      Exit(False);
    end;

    FState := ssStarting;
    FStartError := '';
    FServerThread := TServerThread.Create(Self);
  finally
    FLock.Release;
  end;

  FServerThread.Start;
  Result := True;
end;

procedure TLocalGameServer.Stop;
var
  ServerThread: TServerThread;
begin
  FLock.Acquire;
  try
    ServerThread := FServerThread;
    if Assigned(ServerThread) then
      ServerThread.Terminate;
  finally
    FLock.Release;
  end;

  if Assigned(ServerThread) then
  begin
    ServerThread.WaitFor;
    FLock.Acquire;
    try
      if FServerThread = ServerThread then
        FServerThread := nil;
      FState := ssStopped;
      FStartError := '';
    finally
      FLock.Release;
    end;
    ServerThread.Free;
  end;
end;

function TLocalGameServer.IsActive: Boolean;
begin
  FLock.Acquire;
  try
    Result := FState = ssRunning;
  finally
    FLock.Release;
  end;
end;

function TLocalGameServer.Port: Word;
begin
  FLock.Acquire;
  try
    Result := FPort;
  finally
    FLock.Release;
  end;
end;

procedure TLocalGameServer.RespondJson(var AResponse: TFPHTTPConnectionResponse;
  const StatusCode: Integer; const JsonText: string);
begin
  AResponse.Code := StatusCode;
  AResponse.ContentType := 'application/json; charset=utf-8';
  AResponse.Content := JsonText;
end;

procedure TLocalGameServer.ServeGameFile(const RequestPath: string;
  var AResponse: TFPHTTPConnectionResponse);
var
  RelativePath: string;
  FullPath: string;
  RootPath: string;
begin
  RelativePath := Copy(RequestPath, Length('/games/') + 1, MaxInt);
  RelativePath := StringReplace(RelativePath, '/', PathDelim, [rfReplaceAll]);
  if (RelativePath = '') or (Pos('..', RelativePath) > 0) then
  begin
    AResponse.Code := 403;
    AResponse.Content := 'Akses file tidak diizinkan.';
    Exit;
  end;

  RootPath := IncludeTrailingPathDelimiter(ExpandFileName(GetGamesDirectory));
  FullPath := ExpandFileName(RootPath + RelativePath);
  if (Pos(UpperCase(RootPath), UpperCase(FullPath)) <> 1) or
    not FileExists(FullPath) then
  begin
    AResponse.Code := 404;
    AResponse.Content := 'File minigame tidak ditemukan.';
    Exit;
  end;

  AResponse.Code := 200;
  AResponse.ContentType := GetMimeType(FullPath);
  AResponse.ContentStream := TFileStream.Create(FullPath, fmOpenRead or fmShareDenyNone);
  AResponse.FreeContentStream := True;
end;

procedure TLocalGameServer.HandleRequest(Sender: TObject;
  var ARequest: TFPHTTPConnectionRequest;
  var AResponse: TFPHTTPConnectionResponse);
var
  JsonData: TJSONData;
  JsonObject: TJSONObject;
  EventName, QuestId, SessionId, StatusText: string;
  I: Integer;
  ValidQuest: Boolean;
begin
  if SameText(ARequest.Method, 'GET') and (Pos('/games/', ARequest.URI) = 1) then
  begin
    ServeGameFile(ARequest.URI, AResponse);
    Exit;
  end;

  if SameText(ARequest.Method, 'GET') and SameText(ARequest.URI, '/api/status') then
  begin
    FLock.Acquire;
    try StatusText := FStatus; finally FLock.Release; end;
    if StatusText = '' then StatusText := '{"active":false}';
    RespondJson(AResponse, 200, StatusText);
    Exit;
  end;

  if SameText(ARequest.Method, 'POST') and SameText(ARequest.URI, '/api/event') then
  begin
    try
      JsonData := GetJSON(ARequest.Content);
      try
        if JsonData.JSONType <> jtObject then
        begin
          RespondJson(AResponse, 400,
            '{"success":false,"message":"Data bukan objek JSON."}');
          Exit;
        end;
        JsonObject := TJSONObject(JsonData);
        EventName := JsonObject.Get('event', '');
        QuestId := JsonObject.Get('questId', '');
        SessionId := JsonObject.Get('sessionId', '');
        ValidQuest := False;
        for I := 1 to QuestCount do if QuestId = QuestIds[I] then ValidQuest := True;
        if not ((EventName = 'game-ready') or (EventName = 'game-completed') or
          ((EventName = 'quest-completed') and ValidQuest)) then
        begin
          RespondJson(AResponse, 400,
            '{"success":false,"message":"Event atau quest tidak valid."}');
          Exit;
        end;

        FLock.Acquire;
        try
          if (FSessionId = '') or (SessionId <> FSessionId) then
            RespondJson(AResponse, 403, '{"success":false,"message":"Sesi tidak aktif."}')
          else if FEvents.Count >= 100 then
            RespondJson(AResponse, 429, '{"success":false,"message":"Antrean penuh."}')
          else begin
            FEvents.Add(EventName + '|' + QuestId);
            RespondJson(AResponse, 202, '{"success":true,"queued":true}');
          end;
        finally FLock.Release; end;
      finally
        JsonData.Free;
      end;
    except
      on E: Exception do
        RespondJson(AResponse, 400,
          '{"success":false,"message":"JSON tidak dapat dibaca."}');
    end;
    Exit;
  end;

  RespondJson(AResponse, 404,
    '{"success":false,"message":"Endpoint tidak ditemukan."}');
end;

function StartLocalGameServer(out ErrorMessage: string): Boolean;
begin
  if not Assigned(GameServer) then
    GameServer := TLocalGameServer.Create;
  Result := GameServer.Start(ErrorMessage);
end;

procedure StopLocalGameServer;
begin
  FreeAndNil(GameServer);
end;

function IsLocalGameServerActive: Boolean;
begin
  Result := Assigned(GameServer) and GameServer.IsActive;
end;

function GetGameUrl(const SessionId: string): string;
var
  ActivePort: Word;
begin
  ActivePort := LocalServerPort;
  if Assigned(GameServer) then
    ActivePort := GameServer.Port;
  Result := Format('http://127.0.0.1:%d/games/main-game/index.html#%s',
    [ActivePort, SessionId]);
end;

procedure BeginBridgeSession(const SessionId: string);
begin
  if not Assigned(GameServer) then Exit;
  GameServer.FLock.Acquire;
  try GameServer.FEvents.Clear; GameServer.FSessionId := SessionId; GameServer.FStatus := '';
  finally GameServer.FLock.Release; end;
end;

procedure EndBridgeSession;
var Data: TJSONData; Obj: TJSONObject;
begin
  if not Assigned(GameServer) then Exit;
  GameServer.FLock.Acquire;
  try
    GameServer.FEvents.Clear;
    if GameServer.FSessionId <> '' then
    begin
      Data := nil;
      try
        Data := GetJSON(GameServer.FStatus);
        if Data.JSONType = jtObject then
        begin
          Obj := TJSONObject(Data);
          Obj.Booleans['active'] := False;
          if Obj.Get('status', '') = 'playing' then Obj.Strings['status'] := 'cancelled';
          GameServer.FStatus := Obj.AsJSON;
        end
        else GameServer.FStatus := '{"active":false}';
      except
        GameServer.FStatus := '{"active":false}';
      end;
      Data.Free;
    end;
    GameServer.FSessionId := '';
  finally GameServer.FLock.Release; end;
end;

procedure UpdateBridgeStatus(const JsonText: string);
begin
  if not Assigned(GameServer) then Exit;
  GameServer.FLock.Acquire;
  try GameServer.FStatus := JsonText; finally GameServer.FLock.Release; end;
end;

function TakeGameEvent(out EventName, QuestId: string): Boolean;
var S: string; P: Integer;
begin
  Result := False; EventName := ''; QuestId := '';
  if not Assigned(GameServer) then Exit;
  GameServer.FLock.Acquire;
  try
    if GameServer.FEvents.Count = 0 then Exit;
    S := GameServer.FEvents[0]; GameServer.FEvents.Delete(0);
    P := Pos('|', S); EventName := Copy(S, 1, P-1); QuestId := Copy(S, P+1, MaxInt); Result := True;
  finally GameServer.FLock.Release; end;
end;

end.
