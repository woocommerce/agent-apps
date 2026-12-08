1. Keep the three values in a file that only you can read. In a terminal run:

   ```sh
   touch ~/.woocommerce-assistant && chmod 600 ~/.woocommerce-assistant
   ```

   Open `~/.woocommerce-assistant` in a text editor and put these three lines in it:

   ```sh
   export WP_API_URL="https://YOUR-STORE{{selfHosted.endpointPath}}"
   export WP_API_USERNAME="YOUR-ASSISTANT-USERNAME"
   export WP_API_PASSWORD="YOUR APPLICATION PASSWORD"
   ```

   Save the file and run `chmod 600 ~/.woocommerce-assistant` once more: some editors replace the file when they save, and the new one may be readable by others.

   Then add this line to your shell profile (for example `~/.zshrc`) and open a new terminal:

   ```sh
   . ~/.woocommerce-assistant
   ```

   Do not put the password in the shell profile itself: profiles are often backed up or shared between computers. Programs you start from that terminal can read the three values, so use this on your own computer only.
