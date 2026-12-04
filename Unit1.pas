unit Unit1;

{$mode objfpc}{$H+}

interface

uses
  Classes, SysUtils, Forms, Controls, Graphics, Dialogs, StdCtrls, ExtCtrls,
  uGameSession, uLevelSelect, uLeaderboard, uSettings, uLocalServer;

type
  TForm1 = class(TForm)
  private
    FContentPanel: TPanel;
    FTitleLabel: TLabel;
    FSubtitleLabel: TLabel;
    FNameLabel: TLabel;
    FNameEdit: TEdit;
    FValidationLabel: TLabel;
    FStartButton: TButton;
    FLeaderboardButton: TButton;
    FSettingsButton: TButton;
    FExitButton: TButton;
    FFooterLabel: TLabel;
    FSession: TGameSession;
    procedure StartButtonClick(Sender: TObject);
    procedure LeaderboardButtonClick(Sender: TObject);
    procedure SettingsButtonClick(Sender: TObject);
    procedure ExitButtonClick(Sender: TObject);
    procedure NameEditChange(Sender: TObject);
    procedure ShowValidation(const MessageText: string; IsError: Boolean);
  public
    constructor Create(TheOwner: TComponent); override;
    destructor Destroy; override;
    property Session: TGameSession read FSession;
  end;

var
  Form1: TForm1;

implementation

constructor TForm1.Create(TheOwner: TComponent);
begin
  inherited Create(TheOwner);
  Caption := 'Project ASAS 15';
  ClientWidth := 560;
  ClientHeight := 520;
  Position := poScreenCenter;
  BorderStyle := bsSingle;
  Constraints.MinWidth := 576;
  Constraints.MinHeight := 559;
  Color := RGBToColor(22, 30, 48);
  FSession := TGameSession.Create;

  FContentPanel := TPanel.Create(Self);
  FContentPanel.Parent := Self;
  FContentPanel.BevelOuter := bvNone;
  FContentPanel.Color := RGBToColor(35, 47, 72);
  FContentPanel.SetBounds(55, 45, 450, 430);

  FTitleLabel := TLabel.Create(Self);
  FTitleLabel.Parent := FContentPanel;
  FTitleLabel.Caption := 'PETUALANGAN QUEST';
  FTitleLabel.Font.Name := 'Segoe UI';
  FTitleLabel.Font.Size := 17;
  FTitleLabel.Font.Style := [fsBold];
  FTitleLabel.Font.Color := clWhite;
  FTitleLabel.AutoSize := False;
  FTitleLabel.Alignment := taCenter;
  FTitleLabel.SetBounds(25, 35, 400, 30);

  FSubtitleLabel := TLabel.Create(Self);
  FSubtitleLabel.Parent := FContentPanel;
  FSubtitleLabel.Caption := 'Selesaikan seluruh quest dengan waktu tercepat!';
  FSubtitleLabel.Font.Name := 'Segoe UI';
  FSubtitleLabel.Font.Size := 10;
  FSubtitleLabel.Font.Color := RGBToColor(204, 214, 235);
  FSubtitleLabel.AutoSize := False;
  FSubtitleLabel.Alignment := taCenter;
  FSubtitleLabel.SetBounds(25, 73, 400, 24);

  FNameLabel := TLabel.Create(Self);
  FNameLabel.Parent := FContentPanel;
  FNameLabel.Caption := 'Nama pemain';
  FNameLabel.Font.Name := 'Segoe UI';
  FNameLabel.Font.Size := 10;
  FNameLabel.Font.Style := [fsBold];
  FNameLabel.Font.Color := clWhite;
  FNameLabel.SetBounds(65, 125, 180, 22);

  FNameEdit := TEdit.Create(Self);
  FNameEdit.Parent := FContentPanel;
  FNameEdit.Font.Name := 'Segoe UI';
  FNameEdit.Font.Size := 11;
  FNameEdit.MaxLength := 0;
  FNameEdit.TextHint := 'Masukkan nama (3-20 karakter)';
  FNameEdit.SetBounds(65, 150, 320, 32);
  FNameEdit.OnChange := @NameEditChange;

  FValidationLabel := TLabel.Create(Self);
  FValidationLabel.Parent := FContentPanel;
  FValidationLabel.Font.Name := 'Segoe UI';
  FValidationLabel.Font.Size := 9;
  FValidationLabel.AutoSize := False;
  FValidationLabel.Alignment := taCenter;
  FValidationLabel.SetBounds(50, 190, 350, 22);

  FStartButton := TButton.Create(Self);
  FStartButton.Parent := FContentPanel;
  FStartButton.Caption := 'Mulai Permainan';
  FStartButton.Font.Name := 'Segoe UI';
  FStartButton.Font.Size := 11;
  FStartButton.Font.Style := [fsBold];
  FStartButton.SetBounds(65, 230, 320, 40);
  FStartButton.OnClick := @StartButtonClick;

  FLeaderboardButton := TButton.Create(Self);
  FLeaderboardButton.Parent := FContentPanel;
  FLeaderboardButton.Caption := 'Leaderboard';
  FLeaderboardButton.Font.Name := 'Segoe UI';
  FLeaderboardButton.Font.Size := 10;
  FLeaderboardButton.SetBounds(65, 285, 153, 35);
  FLeaderboardButton.OnClick := @LeaderboardButtonClick;

  FSettingsButton := TButton.Create(Self);
  FSettingsButton.Parent := FContentPanel;
  FSettingsButton.Caption := 'Settings';
  FSettingsButton.Font.Name := 'Segoe UI';
  FSettingsButton.Font.Size := 10;
  FSettingsButton.SetBounds(232, 285, 153, 35);
  FSettingsButton.OnClick := @SettingsButtonClick;

  FExitButton := TButton.Create(Self);
  FExitButton.Parent := FContentPanel;
  FExitButton.Caption := 'Keluar';
  FExitButton.Font.Name := 'Segoe UI';
  FExitButton.Font.Size := 10;
  FExitButton.SetBounds(65, 335, 320, 35);
  FExitButton.OnClick := @ExitButtonClick;

  FFooterLabel := TLabel.Create(Self);
  FFooterLabel.Parent := FContentPanel;
  FFooterLabel.Caption := 'Skor dicatat setelah seluruh quest selesai.';
  FFooterLabel.Font.Name := 'Segoe UI';
  FFooterLabel.Font.Size := 9;
  FFooterLabel.Font.Color := RGBToColor(169, 185, 217);
  FFooterLabel.AutoSize := False;
  FFooterLabel.Alignment := taCenter;
  FFooterLabel.SetBounds(25, 390, 400, 20);
  ActiveControl := FNameEdit;
end;

destructor TForm1.Destroy;
begin
  StopLocalGameServer;
  FSession.Free;
  inherited Destroy;
end;

procedure TForm1.ShowValidation(const MessageText: string; IsError: Boolean);
begin
  FValidationLabel.Caption := MessageText;
  if IsError then
    FValidationLabel.Font.Color := RGBToColor(255, 166, 166)
  else
    FValidationLabel.Font.Color := RGBToColor(164, 234, 181);
end;

procedure TForm1.NameEditChange(Sender: TObject);
begin
  if Length(FNameEdit.Text) > MaxPlayerNameLength then
  begin
    ShowValidation('Karakter nama hanya boleh 3-20 karakter.', True);
    Exit;
  end;

  if FValidationLabel.Caption <> '' then
    FValidationLabel.Caption := '';
end;

procedure TForm1.StartButtonClick(Sender: TObject);
var
  ErrorMessage: string;
  LevelSelectForm: TLevelSelectForm;
begin
  EndBridgeSession;
  if not FSession.StartNewGame(FNameEdit.Text, ErrorMessage) then
  begin
    ShowValidation(ErrorMessage, True);
    FNameEdit.SetFocus;
    Exit;
  end;

  if not IsLocalGameServerActive and
    not StartLocalGameServer(ErrorMessage) then
  begin
    FSession.Reset;
    ShowValidation(ErrorMessage, True);
    Exit;
  end;

  ShowValidation('Sesi untuk ' + FSession.PlayerName + ' berhasil dibuat.', False);
  // The session keeps its own validated copy of the name; clear the homepage
  // field so it is ready for the next player when the session returns.
  FNameEdit.Clear;
  LevelSelectForm := TLevelSelectForm.Create(Self);
  try
    LevelSelectForm.Session := FSession;
    LevelSelectForm.ShowModal;
  finally
    LevelSelectForm.Free;
    // Leaving the level screen without finishing all levels cancels the run.
    // A completed run has already been recorded before the screen closes.
    EndBridgeSession;
    FSession.Reset;
    FNameEdit.Clear;
    ShowValidation('', False);
    FNameEdit.SetFocus;
  end;
end;

procedure TForm1.LeaderboardButtonClick(Sender: TObject);
var
  LeaderboardForm: TLeaderboardForm;
begin
  LeaderboardForm := TLeaderboardForm.Create(Self);
  try
    LeaderboardForm.ShowModal;
  finally
    LeaderboardForm.Free;
  end;
end;

procedure TForm1.SettingsButtonClick(Sender: TObject);
var
  SettingsForm: TSettingsForm;
begin
  SettingsForm := TSettingsForm.Create(Self);
  try
    SettingsForm.ShowModal;
  finally
    SettingsForm.Free;
  end;
end;

procedure TForm1.ExitButtonClick(Sender: TObject);
begin
  Close;
end;

end.
