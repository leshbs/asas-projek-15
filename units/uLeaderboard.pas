unit uLeaderboard;
{$mode objfpc}{$H+}
interface
uses Classes, SysUtils, Forms, Controls, Graphics, StdCtrls, ExtCtrls, Grids;
type
  TFetchThread = class(TThread)
  public
    Content, ErrorMessage: string;
    constructor Create;
    procedure Execute; override;
  end;
  TLeaderboardForm = class(TForm)
  private
    FGrid: TStringGrid;
    FMessageLabel: TLabel;
    FTimer: TTimer;
    FWorker: TFetchThread;
    procedure CloseButtonClick(Sender: TObject);
    procedure Tick(Sender: TObject);
    procedure DisplayData(const Content: string);
  public
    constructor Create(TheOwner: TComponent); override;
    destructor Destroy; override;
  end;
implementation
uses Windows, WinInet, fpjson, jsonparser, uGameSession;
const LeaderboardURL = 'https://yersinia-pestis-default-rtdb.asia-southeast1.firebasedatabase.app/sessions.json';
type
  TRow = record Name, Status: string; Done, Total: Integer; Elapsed: QWord; end;
  TRows = array of TRow;
constructor TFetchThread.Create;
begin inherited Create(True); FreeOnTerminate := False; end;
procedure TFetchThread.Execute;
var Internet, Request: HINTERNET; Buffer: array[0..4095] of Byte; Count, Timeout: DWORD; Part: RawByteString;
begin
  Internet := InternetOpen('ASAS15', INTERNET_OPEN_TYPE_PRECONFIG, nil, nil, 0);
  if Internet = nil then begin ErrorMessage := 'Koneksi internet gagal.'; Exit; end;
  try
    Timeout := 5000;
    InternetSetOption(Internet, INTERNET_OPTION_CONNECT_TIMEOUT, @Timeout, SizeOf(Timeout));
    InternetSetOption(Internet, INTERNET_OPTION_RECEIVE_TIMEOUT, @Timeout, SizeOf(Timeout));
    Request := InternetOpenUrl(Internet, PChar(LeaderboardURL), nil, 0, INTERNET_FLAG_RELOAD or INTERNET_FLAG_NO_CACHE_WRITE, 0);
    if Request = nil then begin ErrorMessage := 'Leaderboard tidak dapat diakses.'; Exit; end;
    try
      repeat
        if not InternetReadFile(Request, @Buffer[0], SizeOf(Buffer), Count) then
        begin ErrorMessage := 'Leaderboard gagal dibaca.'; Exit; end;
        if Count > 0 then begin SetString(Part, PAnsiChar(@Buffer[0]), Count); Content := Content + string(Part); end;
      until (Count = 0) or Terminated;
    finally InternetCloseHandle(Request); end;
  finally InternetCloseHandle(Internet); end;
end;
constructor TLeaderboardForm.Create(TheOwner: TComponent);
var B: TButton;
begin
  inherited Create(TheOwner); Caption := 'Leaderboard Bersama'; ClientWidth := 620; ClientHeight := 430;
  Position := poScreenCenter; BorderStyle := bsSingle; Color := RGBToColor(22,30,48);
  FMessageLabel := TLabel.Create(Self); FMessageLabel.Parent := Self; FMessageLabel.Font.Color := clWhite;
  FMessageLabel.AutoSize := False; FMessageLabel.SetBounds(25,20,570,40); FMessageLabel.Caption := 'Memuat leaderboard...';
  FGrid := TStringGrid.Create(Self); FGrid.Parent := Self; FGrid.ColCount := 5; FGrid.RowCount := 2; FGrid.FixedRows := 1;
  FGrid.ColWidths[0] := 65; FGrid.ColWidths[1] := 155; FGrid.ColWidths[2] := 105; FGrid.ColWidths[3] := 110; FGrid.ColWidths[4] := 105;
  FGrid.Cells[0,0] := 'Rank'; FGrid.Cells[1,0] := 'Nama'; FGrid.Cells[2,0] := 'Progress'; FGrid.Cells[3,0] := 'Waktu'; FGrid.Cells[4,0] := 'Status';
  FGrid.SetBounds(25,70,570,270);
  B := TButton.Create(Self); B.Parent := Self; B.Caption := 'Kembali'; B.SetBounds(230,360,160,35); B.OnClick := @CloseButtonClick;
  FTimer := TTimer.Create(Self); FTimer.Interval := 2000; FTimer.OnTimer := @Tick; FTimer.Enabled := True;
  FWorker := TFetchThread.Create; FWorker.Start;
end;
destructor TLeaderboardForm.Destroy;
begin
  FTimer.Enabled := False;
  if Assigned(FWorker) then begin FWorker.Terminate; FWorker.WaitFor; FWorker.Free; end;
  inherited Destroy;
end;
procedure TLeaderboardForm.Tick(Sender: TObject);
begin
  if Assigned(FWorker) then
  begin
    if not FWorker.Finished then Exit;
    FWorker.WaitFor;
    if FWorker.ErrorMessage <> '' then FMessageLabel.Caption := FWorker.ErrorMessage
    else DisplayData(FWorker.Content);
    FreeAndNil(FWorker);
  end;
  FWorker := TFetchThread.Create; FWorker.Start;
end;
procedure TLeaderboardForm.DisplayData(const Content: string);
var Root, UserData, Item: TJSONData; Users, Sessions, Obj: TJSONObject;
    Rows: TRows; R, Temp: TRow; I,J,K,L,Rank: Integer; Swap: Boolean;
begin
  try
    Root := GetJSON(Content);
    try
      if Root.JSONType = jtNull then begin FGrid.RowCount := 2; FMessageLabel.Caption := 'Belum ada progress.'; Exit; end;
      if Root.JSONType <> jtObject then raise Exception.Create('Data tidak valid');
      Users := TJSONObject(Root); SetLength(Rows,0);
      for I := 0 to Users.Count-1 do begin
        UserData := Users.Items[I]; if UserData.JSONType <> jtObject then Continue;
        Sessions := TJSONObject(UserData);
        for J := 0 to Sessions.Count-1 do begin
          Item := Sessions.Items[J]; if Item.JSONType <> jtObject then Continue;
          Obj := TJSONObject(Item); R.Name := Obj.Get('playerName',''); R.Status := Obj.Get('status','');
          R.Done := Obj.Get('questsCompleted',0); R.Total := Obj.Get('totalQuests',0);
          R.Elapsed := QWord(Obj.Get('elapsedMilliseconds',Int64(0)));
          if (R.Name = '') or (R.Total <= 0) or (R.Done < 0) or (R.Done > R.Total) or
             ((R.Status <> 'playing') and (R.Status <> 'completed')) then Continue;
          SetLength(Rows, Length(Rows)+1); Rows[High(Rows)] := R;
        end;
      end;
      for K := 0 to High(Rows)-1 do for L := K+1 to High(Rows) do begin
        Swap := ((Rows[K].Status <> 'completed') and (Rows[L].Status = 'completed')) or
          ((Rows[K].Status = 'completed') and (Rows[L].Status = 'completed') and (Rows[L].Elapsed < Rows[K].Elapsed)) or
          ((Rows[K].Status = 'playing') and (Rows[L].Status = 'playing') and (Rows[L].Done / Rows[L].Total > Rows[K].Done / Rows[K].Total));
        if Swap then begin Temp := Rows[K]; Rows[K] := Rows[L]; Rows[L] := Temp; end;
      end;
      FGrid.RowCount := Length(Rows)+1; if FGrid.RowCount < 2 then FGrid.RowCount := 2;
      for I := 0 to 4 do FGrid.Cells[I,1] := '';
      Rank := 0;
      for I := 0 to High(Rows) do begin
        if Rows[I].Status = 'completed' then begin Inc(Rank); FGrid.Cells[0,I+1] := IntToStr(Rank); FGrid.Cells[3,I+1] := FormatElapsedMinutesSeconds(Rows[I].Elapsed); end
        else begin FGrid.Cells[0,I+1] := '-'; FGrid.Cells[3,I+1] := '-'; end;
        FGrid.Cells[1,I+1] := Rows[I].Name;
        FGrid.Cells[2,I+1] := IntToStr(Round(100 * Rows[I].Done / Rows[I].Total)) + '%';
        FGrid.Cells[4,I+1] := Rows[I].Status;
      end;
      FMessageLabel.Caption := 'Leaderboard bersama (diperbarui tiap 2 detik)';
    finally Root.Free; end;
  except on E: Exception do FMessageLabel.Caption := 'Leaderboard tidak dapat dibaca: ' + E.Message; end;
end;
procedure TLeaderboardForm.CloseButtonClick(Sender: TObject);
begin Close; end;
end.
