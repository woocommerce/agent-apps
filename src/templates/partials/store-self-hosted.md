1. **Check the store address starts with `https://`.** Open your store in a browser and look for the padlock.
2. **Check permalinks.** In the dashboard go to **Settings > Permalinks**. If **Plain** is selected, pick **Post name** and save.
3. **Install the MCP Adapter plugin.** Go to **Plugins > Add New Plugin**, search for **MCP Adapter**, choose **Install Now**, then **Activate**.
4. **Create a user for your assistant.** Go to **Users > Add New User**. Pick a username such as `ai-assistant` and the role **Shop manager**. Do not use your own account: a separate user can be switched off at any time without touching yours.
5. **Create an application password for that user.** Open the new user (**Users**, then **Edit**), scroll to **Application Passwords**, type a name for it, and choose **Add New Application Password**. WordPress shows the password once, so keep the page open until you have entered it in the next step.

Your **store connection URL** is your store address followed by `{{selfHosted.endpointPath}}`, for example `{{selfHosted.urlExample}}`.

Never paste the application password into a chat. It only goes into the settings field described below.
