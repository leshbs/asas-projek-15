unit uSettings;

{$mode objfpc}{$H+}

interface

uses
  Classes, SysUtils, Forms, Controls, Graphics, Dialogs, StdCtrls, ExtCtrls;

type
  TSettingsForm = class(TForm)
  private
    FMusicCheckBox: TCheckBox;
    FSoundEffectsCheckBox: TCheckBox;
    FThemeLabel: TLabel;
    FThemeComboBox: TComboBox;
    FStatusLabel: TLabel;
    FSaveButton: TButton;
    FCancelButton: TButton;
    procedure SaveButtonClick(Sender: TObject);
    procedure CancelButtonClick(Sender: TObject);
  public
    constructor Create(TheOwner: TComponent); override;
  end;

implementation

uses
  uStorage;

constructor TSettingsForm.Create(TheOwner: TComponent);
var
  Settings: TGameSettings;
  ErrorMessage: string;
begin
  inherited Create(TheOwner);
  Caption := 'Settings';
  ClientWidth := 450;
  ClientHeight := 360;
  Position := poScreenCenter;
  BorderStyle := bsSingle;
  Color := RGBToColor(22, 30, 48);

  FMusicCheckBox := TCheckBox.Create(Self);
  FMusicCheckBox.Parent := Self;
  FMusicCheckBox.Caption := 'Musik aktif';
  FMusicCheckBox.Font.Name := 'Segoe UI';
  FMusicCheckBox.Font.Size := 11;
  FMusicCheckBox.Font.Color := clWhite;
  FMusicCheckBox.SetBounds(70, 65, 280, 30);

  FSoundEffectsCheckBox := TCheckBox.Create(Self);
  FSoundEffectsCheckBox.Parent := Self;
  FSoundEffectsCheckBox.Caption := 'Efek suara aktif';
  FSoundEffectsCheckBox.Font.Name := 'Segoe UI';
  FSoundEffectsCheckBox.Font.Size := 11;
  FSoundEffectsCheckBox.Font.Color := clWhite;
  FSoundEffectsCheckBox.SetBounds(70, 105, 280, 30);

  FThemeLabel := TLabel.Create(Self);
  FThemeLabel.Parent := Self;
  FThemeLabel.Caption := 'Tema tampilan';
  FThemeLabel.Font.Name := 'Segoe UI';
  FThemeLabel.Font.Size := 10;
  FThemeLabel.Font.Color := clWhite;
  FThemeLabel.SetBounds(70, 155, 180, 22);

  FThemeComboBox := TComboBox.Create(Self);
  FThemeComboBox.Parent := Self;
  FThemeComboBox.Style := csDropDownList;
  FThemeComboBox.Items.Add('Biru Gelap');
  FThemeComboBox.Items.Add('Terang');
  FThemeComboBox.SetBounds(70, 182, 310, 30);

  FStatusLabel := TLabel.Create(Self);
  FStatusLabel.Parent := Self;
  FStatusLabel.Font.Name := 'Segoe UI';
  FStatusLabel.Font.Size := 9;
  FStatusLabel.AutoSize := False;
  FStatusLabel.Alignment := taCenter;
  FStatusLabel.SetBounds(45, 223, 360, 20);

  FSaveButton := TButton.Create(Self);
  FSaveButton.Parent := Self;
  FSaveButton.Caption := 'Simpan';
  FSaveButton.SetBounds(70, 270, 145, 34);
  FSaveButton.OnClick := @SaveButtonClick;

  FCancelButton := TButton.Create(Self);
  FCancelButton.Parent := Self;
  FCancelButton.Caption := 'Batal';
  FCancelButton.SetBounds(235, 270, 145, 34);
  FCancelButton.OnClick := @CancelButtonClick;

  if LoadGameSettings(Settings, ErrorMessage) then
  begin
    FMusicCheckBox.Checked := Settings.MusicEnabled;
    FSoundEffectsCheckBox.Checked := Settings.SoundEffectsEnabled;
    FThemeComboBox.ItemIndex := FThemeComboBox.Items.IndexOf(Settings.ThemeName);
    if FThemeComboBox.ItemIndex < 0 then
      FThemeComboBox.ItemIndex := 0;
  end
  else
  begin
    FMusicCheckBox.Checked := True;
    FSoundEffectsCheckBox.Checked := True;
    FThemeComboBox.ItemIndex := 0;
    FStatusLabel.Caption := 'Settings sebelumnya tidak dapat dibaca.';
    FStatusLabel.Font.Color := RGBToColor(255, 166, 166);
  end;
end;

procedure TSettingsForm.SaveButtonClick(Sender: TObject);
var
  Settings: TGameSettings;
  ErrorMessage: string;
begin
  Settings.MusicEnabled := FMusicCheckBox.Checked;
  Settings.SoundEffectsEnabled := FSoundEffectsCheckBox.Checked;
  Settings.ThemeName := FThemeComboBox.Text;

  if SaveGameSettings(Settings, ErrorMessage) then
    Close
  else
  begin
    FStatusLabel.Caption := 'Settings gagal disimpan: ' + ErrorMessage;
    FStatusLabel.Font.Color := RGBToColor(255, 166, 166);
  end;
end;

procedure TSettingsForm.CancelButtonClick(Sender: TObject);
begin
  Close;
end;

end.
