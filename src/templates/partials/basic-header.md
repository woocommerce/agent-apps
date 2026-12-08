The header value is the word `Basic`, a space, and then your username and application password joined by a colon and base64-encoded. Make it on your own computer, never in a chat. The commands below ask for the pair without showing it, so it is not left in your terminal's history.

- macOS or Linux, in Terminal (bash or zsh): paste the line below and press Enter. Then type `USERNAME:APPLICATION PASSWORD` (nothing shows while you type) and press Enter again. Ctrl-C cancels and leaves the terminal as it was.

  ```sh
  (trap 'stty echo' EXIT; trap 'exit 130' INT; stty -echo; IFS= read -r pair; printf '%s' "$pair" | base64 | tr -d '\n'; echo)
  ```

- Windows, in PowerShell: paste the line below and press Enter. Then type `USERNAME:APPLICATION PASSWORD` and press Enter again.

  ```powershell
  $pair = Read-Host -AsSecureString; [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([Net.NetworkCredential]::new('', $pair).Password)); Remove-Variable pair
  ```

The value to enter is `Basic ` followed by what that prints.
