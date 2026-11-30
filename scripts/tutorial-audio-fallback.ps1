# TEMPORARY narration with the built-in Windows voice for scenes that have no OpenAI TTS clip yet
# (used when the OpenAI account had no credits left). Re-run `npx tsx scripts/tutorial-audio.ts`
# after topping up: delete the *.mp3 files listed in voice/FALLBACK.txt first.
# Usage: powershell -File scripts/tutorial-audio-fallback.ps1
Add-Type -AssemblyName System.Speech
$root = Split-Path -Parent $PSScriptRoot
$n = Get-Content (Join-Path $root "docs/tutorial/narration.json") -Raw | ConvertFrom-Json
$out = Join-Path $root "docs/tutorial/video/assets/voice"
$made = @()
foreach ($s in $n.scenes) {
  $mp3 = Join-Path $out "$($s.id).mp3"
  if (Test-Path $mp3) { continue }
  $wav = Join-Path $out "$($s.id).wav"
  $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
  $synth.SelectVoice("Microsoft Zira Desktop")
  $synth.Rate = 0
  $synth.SetOutputToWaveFile($wav)
  $synth.Speak($s.text)
  $synth.Dispose()
  ffmpeg -hide_banner -loglevel error -y -i $wav -ac 1 -ar 24000 -b:a 96k $mp3
  Remove-Item $wav
  $made += "$($s.id).mp3"
}
if ($made.Count) { Add-Content (Join-Path $out "FALLBACK.txt") ($made -join "`n") }
"fallback clips: $($made -join ', ')"
