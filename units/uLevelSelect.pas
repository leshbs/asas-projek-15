unit uLevelSelect;
{$mode objfpc}{$H+}
interface
uses Classes, SysUtils, Forms, Controls, Graphics, StdCtrls, ExtCtrls, uGameSession;
type
  TLevelSelectForm = class(TForm)
  private
    FSession: TGameSession;
    FName, FTime, FProgress, FHint: TLabel;
    FBack, FOpen: TButton;
    FTimer: TTimer;
    FOpened: Boolean;
    procedure SetSession(const Value: TGameSession);
    procedure Tick(Sender: TObject);
    procedure OpenClick(Sender: TObject);
    procedure BackClick(Sender: TObject);
    procedure UpdateView;
  public
    constructor Create(TheOwner: TComponent); override;
    property Session: TGameSession read FSession write SetSession;
  end;
implementation
uses Dialogs, LCLIntf, Windows, fpjson, uStorage, uLocalServer;
constructor TLevelSelectForm.Create(TheOwner: TComponent);
begin
  inherited Create(TheOwner);
  Caption := 'Sesi Permainan'; ClientWidth := 540; ClientHeight := 340;
  Position := poScreenCenter; BorderStyle := bsSingle; Color := RGBToColor(22,30,48);
  FName := TLabel.Create(Self); FName.Parent := Self; FName.Font.Color := clWhite;
  FName.SetBounds(40,35,450,30);
  FTime := TLabel.Create(Self); FTime.Parent := Self; FTime.Font.Color := clWhite;
  FTime.Font.Size := 20; FTime.SetBounds(40,75,450,40);
  FProgress := TLabel.Create(Self); FProgress.Parent := Self; FProgress.Font.Color := clWhite;
  FProgress.SetBounds(40,135,450,25);
  FHint := TLabel.Create(Self); FHint.Parent := Self; FHint.Font.Color := clWhite;
  FHint.SetBounds(40,175,450,25); FHint.Caption := 'Game dibuka di browser.';
  FOpen := TButton.Create(Self); FOpen.Parent := Self; FOpen.Caption := 'Buka game';
  FOpen.SetBounds(60,235,190,40); FOpen.OnClick := @OpenClick;
  FBack := TButton.Create(Self); FBack.Parent := Self; FBack.Caption := 'Kembali ke menu';
  FBack.SetBounds(280,235,190,40); FBack.OnClick := @BackClick;
  FTimer := TTimer.Create(Self); FTimer.Interval := 200; FTimer.Enabled := False; FTimer.OnTimer := @Tick;
end;
procedure TLevelSelectForm.SetSession(const Value: TGameSession);
begin FSession := Value; BeginBridgeSession(FSession.SessionId); UpdateView; FTimer.Enabled := True; end;
procedure TLevelSelectForm.UpdateView;
var Obj: TJSONObject; Status: string;
begin
  if not Assigned(FSession) then Exit;
  FName.Caption := 'Pemain: ' + FSession.PlayerName;
  FTime.Caption := 'Waktu: ' + FSession.ElapsedMinutesSeconds;
  FProgress.Caption := Format('Quest selesai: %d / %d', [FSession.CompletedQuests, QuestCount]);
  if FSession.State = gssCompleted then Status := 'completed' else Status := 'playing';
  Obj := TJSONObject.Create;
  try
    Obj.Add('active', True); Obj.Add('sessionId', FSession.SessionId); Obj.Add('playerName', FSession.PlayerName);
    Obj.Add('status', Status); Obj.Add('questsCompleted', FSession.CompletedQuests); Obj.Add('totalQuests', QuestCount);
    Obj.Add('elapsedMilliseconds', Int64(FSession.ElapsedMilliseconds));
    UpdateBridgeStatus(Obj.AsJSON);
  finally Obj.Free; end;
end;
procedure TLevelSelectForm.Tick(Sender: TObject);
var EventName, QuestId, ErrorMessage: string;
begin
  if not Assigned(FSession) then Exit;
  if not FOpened and IsLocalGameServerActive then
  begin FOpened := True; OpenClick(nil); end;
  if not FOpened and not IsLocalGameServerActive then
    if not StartLocalGameServer(ErrorMessage) then FHint.Caption := ErrorMessage;
  while TakeGameEvent(EventName, QuestId) do
  begin
    if EventName = 'game-ready' then FSession.Ready
    else if EventName = 'quest-completed' then FSession.CompleteQuest(QuestId)
    else if (EventName = 'game-completed') and FSession.CompleteGame then
    begin
      FOpen.Visible := False;
      if AddLeaderboardScore(FSession.PlayerName, FSession.ElapsedMilliseconds, ErrorMessage) then
        FHint.Caption := 'Selesai! Skor disimpan di leaderboard lokal.'
      else FHint.Caption := 'Selesai, tetapi skor lokal gagal disimpan: ' + ErrorMessage;
      ShowWindow(Handle, SW_SHOWNORMAL);
      BringToFront;
      SetForegroundWindow(Handle);
    end;
  end;
  UpdateView;
end;
procedure TLevelSelectForm.OpenClick(Sender: TObject);
var ErrorMessage: string;
begin
  if not IsLocalGameServerActive then
  begin
    if not StartLocalGameServer(ErrorMessage) then FHint.Caption := ErrorMessage
    else FHint.Caption := 'Menyiapkan game...';
    Exit;
  end;
  if not OpenURL(GetGameUrl(FSession.SessionId)) then
    MessageDlg('Browser tidak dapat dibuka.', mtError, [mbOK], 0);
end;
procedure TLevelSelectForm.BackClick(Sender: TObject);
begin FTimer.Enabled := False; EndBridgeSession; Close; end;
end.
