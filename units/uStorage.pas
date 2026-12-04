unit uStorage;

{$mode objfpc}{$H+}

interface

uses
  SysUtils;

type
  TLeaderboardEntry = record
    PlayerName: string;
    ElapsedMilliseconds: QWord;
  end;

  TLeaderboardEntries = array of TLeaderboardEntry;

  TGameSettings = record
    MusicEnabled: Boolean;
    SoundEffectsEnabled: Boolean;
    ThemeName: string;
  end;

function GetDataDirectory: string;
function GetLeaderboardFileName: string;
function GetSettingsFileName: string;

function LoadLeaderboard(out Entries: TLeaderboardEntries;
  out ErrorMessage: string): Boolean;
function SaveLeaderboard(const Entries: TLeaderboardEntries;
  out ErrorMessage: string): Boolean;
function AddLeaderboardScore(const PlayerName: string;
  const ElapsedMilliseconds: QWord; out ErrorMessage: string): Boolean;
procedure SortLeaderboard(var Entries: TLeaderboardEntries);

function DefaultGameSettings: TGameSettings;
function LoadGameSettings(out Settings: TGameSettings;
  out ErrorMessage: string): Boolean;
function SaveGameSettings(const Settings: TGameSettings;
  out ErrorMessage: string): Boolean;

implementation

uses
  Classes, fpjson, jsonparser;

function GetDataDirectory: string;
begin
  Result := IncludeTrailingPathDelimiter(ExtractFilePath(ParamStr(0))) + 'data';
end;

function GetLeaderboardFileName: string;
begin
  Result := IncludeTrailingPathDelimiter(GetDataDirectory) + 'leaderboard.json';
end;

function GetSettingsFileName: string;
begin
  Result := IncludeTrailingPathDelimiter(GetDataDirectory) + 'settings.json';
end;

function ReadTextFile(const FileName: string; out Content, ErrorMessage: string): Boolean;
var
  TextFile: TStringList;
begin
  Result := False;
  Content := '';
  ErrorMessage := '';
  TextFile := TStringList.Create;
  try
    TextFile.LoadFromFile(FileName);
    Content := TextFile.Text;
    Result := True;
  except
    on E: Exception do
      ErrorMessage := E.Message;
  end;
  TextFile.Free;
end;

function WriteTextFile(const FileName, Content: string;
  out ErrorMessage: string): Boolean;
var
  TextFile: TStringList;
begin
  Result := False;
  ErrorMessage := '';
  try
    if not ForceDirectories(ExtractFileDir(FileName)) then
    begin
      ErrorMessage := 'Folder data tidak dapat dibuat.';
      Exit;
    end;

    TextFile := TStringList.Create;
    try
      TextFile.Text := Content;
      TextFile.SaveToFile(FileName);
      Result := True;
    finally
      TextFile.Free;
    end;
  except
    on E: Exception do
      ErrorMessage := E.Message;
  end;
end;

procedure SortLeaderboard(var Entries: TLeaderboardEntries);
var
  I, J: Integer;
  Temporary: TLeaderboardEntry;
begin
  for I := Low(Entries) to High(Entries) - 1 do
    for J := I + 1 to High(Entries) do
      if Entries[J].ElapsedMilliseconds < Entries[I].ElapsedMilliseconds then
      begin
        Temporary := Entries[I];
        Entries[I] := Entries[J];
        Entries[J] := Temporary;
      end;
end;

function LoadLeaderboard(out Entries: TLeaderboardEntries;
  out ErrorMessage: string): Boolean;
var
  FileContent: string;
  JsonRoot: TJSONData;
  JsonArray: TJSONArray;
  JsonEntry: TJSONObject;
  I: Integer;
begin
  SetLength(Entries, 0);
  ErrorMessage := '';

  if not FileExists(GetLeaderboardFileName) then
    Exit(True);

  if not ReadTextFile(GetLeaderboardFileName, FileContent, ErrorMessage) then
    Exit(False);

  try
    JsonRoot := GetJSON(FileContent);
    try
      if JsonRoot.JSONType <> jtArray then
      begin
        ErrorMessage := 'Format leaderboard tidak valid.';
        Exit(False);
      end;

      JsonArray := TJSONArray(JsonRoot);
      SetLength(Entries, JsonArray.Count);
      for I := 0 to JsonArray.Count - 1 do
      begin
        if JsonArray.Items[I].JSONType <> jtObject then
        begin
          ErrorMessage := 'Salah satu data skor tidak valid.';
          SetLength(Entries, 0);
          Exit(False);
        end;

        JsonEntry := TJSONObject(JsonArray.Items[I]);
        Entries[I].PlayerName := JsonEntry.Get('nama', 'Pemain');
        Entries[I].ElapsedMilliseconds :=
          QWord(JsonEntry.Get('waktu', Int64(0)));
      end;
    finally
      JsonRoot.Free;
    end;
  except
    on E: Exception do
    begin
      ErrorMessage := 'File leaderboard rusak: ' + E.Message;
      SetLength(Entries, 0);
      Exit(False);
    end;
  end;

  SortLeaderboard(Entries);
  Result := True;
end;

function SaveLeaderboard(const Entries: TLeaderboardEntries;
  out ErrorMessage: string): Boolean;
var
  JsonArray: TJSONArray;
  JsonEntry: TJSONObject;
  I: Integer;
begin
  JsonArray := TJSONArray.Create;
  try
    for I := Low(Entries) to High(Entries) do
    begin
      JsonEntry := TJSONObject.Create;
      JsonEntry.Add('nama', Entries[I].PlayerName);
      JsonEntry.Add('waktu', Int64(Entries[I].ElapsedMilliseconds));
      JsonArray.Add(JsonEntry);
    end;
    Result := WriteTextFile(GetLeaderboardFileName, JsonArray.FormatJSON,
      ErrorMessage);
  finally
    JsonArray.Free;
  end;
end;

function AddLeaderboardScore(const PlayerName: string;
  const ElapsedMilliseconds: QWord; out ErrorMessage: string): Boolean;
var
  Entries: TLeaderboardEntries;
  EntryCount: Integer;
begin
  Result := LoadLeaderboard(Entries, ErrorMessage);
  if not Result then
    Exit;

  EntryCount := Length(Entries);
  SetLength(Entries, EntryCount + 1);
  Entries[EntryCount].PlayerName := PlayerName;
  Entries[EntryCount].ElapsedMilliseconds := ElapsedMilliseconds;
  SortLeaderboard(Entries);
  Result := SaveLeaderboard(Entries, ErrorMessage);
end;

function DefaultGameSettings: TGameSettings;
begin
  Result.MusicEnabled := True;
  Result.SoundEffectsEnabled := True;
  Result.ThemeName := 'Biru Gelap';
end;

function LoadGameSettings(out Settings: TGameSettings;
  out ErrorMessage: string): Boolean;
var
  FileContent: string;
  JsonRoot: TJSONData;
  JsonObject: TJSONObject;
begin
  Settings := DefaultGameSettings;
  ErrorMessage := '';
  if not FileExists(GetSettingsFileName) then
    Exit(True);

  if not ReadTextFile(GetSettingsFileName, FileContent, ErrorMessage) then
    Exit(False);

  try
    JsonRoot := GetJSON(FileContent);
    try
      if JsonRoot.JSONType <> jtObject then
      begin
        ErrorMessage := 'Format settings tidak valid.';
        Exit(False);
      end;
      JsonObject := TJSONObject(JsonRoot);
      Settings.MusicEnabled := JsonObject.Get('musik', True);
      Settings.SoundEffectsEnabled := JsonObject.Get('efek_suara', True);
      Settings.ThemeName := JsonObject.Get('tema', 'Biru Gelap');
    finally
      JsonRoot.Free;
    end;
  except
    on E: Exception do
    begin
      ErrorMessage := 'File settings rusak: ' + E.Message;
      Settings := DefaultGameSettings;
      Exit(False);
    end;
  end;
  Result := True;
end;

function SaveGameSettings(const Settings: TGameSettings;
  out ErrorMessage: string): Boolean;
var
  JsonObject: TJSONObject;
begin
  JsonObject := TJSONObject.Create;
  try
    JsonObject.Add('musik', Settings.MusicEnabled);
    JsonObject.Add('efek_suara', Settings.SoundEffectsEnabled);
    JsonObject.Add('tema', Settings.ThemeName);
    Result := WriteTextFile(GetSettingsFileName, JsonObject.FormatJSON,
      ErrorMessage);
  finally
    JsonObject.Free;
  end;
end;

end.
