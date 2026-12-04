unit uGameSession;
{$mode objfpc}{$H+}
interface
uses SysUtils;
const
  MinPlayerNameLength = 3;
  MaxPlayerNameLength = 20;
  QuestCount = 7;
  QuestIds: array[1..QuestCount] of string = ('quest-1', 'quest-2', 'quest-3',
    'quest-4', 'quest-5', 'quest-6', 'quest-7');
type
  TGameSessionState = (gssIdle, gssPlaying, gssCompleted);
  TGameSession = class
  private
    FName: string;
    FId: string;
    FState: TGameSessionState;
    FStarted, FFinished: QWord;
    FQuests: array[1..QuestCount] of Boolean;
    function GetElapsed: QWord;
    function GetQuestCount: Integer;
  public
    constructor Create;
    procedure Reset;
    function StartNewGame(const Name: string; out ErrorMessage: string): Boolean;
    function Ready: Boolean;
    function CompleteQuest(const Id: string): Boolean;
    function CompleteGame: Boolean;
    function ElapsedMinutesSeconds: string;
    property PlayerName: string read FName;
    property SessionId: string read FId;
    property State: TGameSessionState read FState;
    property ElapsedMilliseconds: QWord read GetElapsed;
    property CompletedQuests: Integer read GetQuestCount;
  end;
function ValidatePlayerName(const APlayerName: string; out CleanName, ErrorMessage: string): Boolean;
function FormatElapsedMinutesSeconds(const Milliseconds: QWord): string;
implementation
function ValidatePlayerName(const APlayerName: string; out CleanName, ErrorMessage: string): Boolean;
begin
  CleanName := Trim(APlayerName); ErrorMessage := '';
  if (Length(APlayerName) > MaxPlayerNameLength) or (Length(CleanName) < MinPlayerNameLength) then
  begin ErrorMessage := 'Nama harus terdiri dari 3-20 karakter.'; Exit(False); end;
  Result := True;
end;
function FormatElapsedMinutesSeconds(const Milliseconds: QWord): string;
begin
  Result := Format('%.2d:%.2d', [Milliseconds div 60000, (Milliseconds div 1000) mod 60]);
end;
constructor TGameSession.Create;
begin inherited Create; Reset; end;
procedure TGameSession.Reset;
begin
  FName := ''; FId := ''; FState := gssIdle; FStarted := 0; FFinished := 0;
  FillChar(FQuests, SizeOf(FQuests), 0);
end;
function TGameSession.StartNewGame(const Name: string; out ErrorMessage: string): Boolean;
var Clean: string; Id: TGUID;
begin
  Result := ValidatePlayerName(Name, Clean, ErrorMessage);
  if not Result then Exit;
  if CreateGUID(Id) <> 0 then begin ErrorMessage := 'ID sesi gagal dibuat.'; Exit(False); end;
  Reset; FName := Clean; FId := GUIDToString(Id); FState := gssPlaying;
end;
function TGameSession.Ready: Boolean;
begin
  Result := FState = gssPlaying;
  if Result and (FStarted = 0) then FStarted := GetTickCount64;
end;
function TGameSession.CompleteQuest(const Id: string): Boolean;
var I: Integer;
begin
  Result := False;
  if (FState <> gssPlaying) or (FStarted = 0) then Exit;
  for I := 1 to QuestCount do
    if Id = QuestIds[I] then
    begin
      if FQuests[I] then Exit(True);
      if (I > 1) and not FQuests[I - 1] then Exit(False);
      FQuests[I] := True;
      Exit(True);
    end;
end;
function TGameSession.CompleteGame: Boolean;
begin
  Result := (FState = gssPlaying) and (FStarted <> 0) and (CompletedQuests = QuestCount);
  if Result then begin FFinished := GetTickCount64; FState := gssCompleted; end;
end;
function TGameSession.GetQuestCount: Integer;
var I: Integer;
begin Result := 0; for I := 1 to QuestCount do if FQuests[I] then Inc(Result); end;
function TGameSession.GetElapsed: QWord;
begin
  if FStarted = 0 then Exit(0);
  if FState = gssCompleted then Exit(FFinished - FStarted);
  if FState = gssPlaying then Exit(GetTickCount64 - FStarted);
  Result := 0;
end;
function TGameSession.ElapsedMinutesSeconds: string;
begin Result := FormatElapsedMinutesSeconds(ElapsedMilliseconds); end;
end.
