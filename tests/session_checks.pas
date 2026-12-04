program session_checks;
{$mode objfpc}{$H+}
uses SysUtils, uGameSession, uStorage;
var S: TGameSession; Err, Clean: string; SavedTime: QWord; Entries: TLeaderboardEntries;
procedure Check(Condition: Boolean; const LabelText: string);
begin if not Condition then begin WriteLn('FAIL: ', LabelText); Halt(1); end; WriteLn('PASS: ', LabelText); end;
begin
  Check(not ValidatePlayerName('', Clean, Err), 'nama kosong ditolak');
  Check(not ValidatePlayerName('ab', Clean, Err), 'nama pendek ditolak');
  Check(ValidatePlayerName('abc', Clean, Err), 'nama tiga karakter');
  Check(ValidatePlayerName(StringOfChar('a',20), Clean, Err), 'nama dua puluh karakter');
  Check(not ValidatePlayerName(StringOfChar('a',21), Clean, Err), 'nama terlalu panjang');
  S := TGameSession.Create;
  try
    Check(S.StartNewGame('Uji Pemain', Err), 'sesi dimulai');
    Check(not S.CompleteQuest('quest-1'), 'quest sebelum game siap ditolak');
    Check(S.ElapsedMilliseconds = 0, 'timer belum dimulai');
    Check(S.Ready, 'game siap'); Sleep(40);
    Check(S.ElapsedMilliseconds > 0, 'timer berjalan');
    Check(not S.CompleteGame, 'game belum selesai ditolak');
    Check(not S.CompleteQuest('unknown'), 'quest tidak dikenal ditolak');
    Check(not S.CompleteQuest('quest-2') and (S.CompletedQuests = 0), 'quest terkunci ditolak');
    Check(S.CompleteQuest('quest-1') and S.CompleteQuest('quest-1') and (S.CompletedQuests = 1), 'quest ganda dihitung sekali');
    Check(S.CompleteQuest('quest-2') and S.CompleteQuest('quest-3') and
      S.CompleteQuest('quest-4') and S.CompleteQuest('quest-5') and
      S.CompleteQuest('quest-6') and S.CompleteQuest('quest-7'), 'semua quest selesai berurutan');
    Check(S.CompleteGame, 'permainan selesai');
    SavedTime := S.ElapsedMilliseconds; Sleep(40);
    Check(S.ElapsedMilliseconds = SavedTime, 'timer berhenti');
    Check(not S.CompleteGame, 'skor tidak diselesaikan dua kali');
    Check(AddLeaderboardScore(S.PlayerName, SavedTime, Err), 'simpan skor lokal');
    Check(LoadLeaderboard(Entries, Err) and (Length(Entries) = 1) and (Entries[0].PlayerName = 'Uji Pemain'), 'baca skor lokal');
    S.Reset;
    Check((S.State = gssIdle) and (S.ElapsedMilliseconds = 0) and (S.CompletedQuests = 0), 'pembatalan reset sesi');
  finally S.Free; end;
end.
