The header value is the word `Basic`, a space, and then your username and application password joined by a colon and base64-encoded. Make it on your own computer, never in a chat:

- macOS or Linux, in Terminal: `printf '%s' 'USERNAME:APPLICATION PASSWORD' | base64`
- Windows, in PowerShell: `[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes('USERNAME:APPLICATION PASSWORD'))`

The value to enter is `Basic ` followed by what that prints.
