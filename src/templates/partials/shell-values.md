1. Keep the three values in a folder that only you can open. In a terminal run:

   ```sh
   mkdir -p ~/.woocommerce-assistant && chmod 700 ~/.woocommerce-assistant
   ```

   In a text editor, create the file `~/.woocommerce-assistant/values` and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Nobody else can open that folder, so the file in it stays private however your editor saves it.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant/values
   ```

   Do not put the password in the shell profile itself: profiles are often backed up or shared between computers. Programs you start from that terminal can read the three values, so use this on your own computer only.
