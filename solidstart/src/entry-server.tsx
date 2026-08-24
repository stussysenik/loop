import { StartServer, createHandler } from "@solidjs/start/server";

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => (
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link
            rel="icon"
            href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='30' y='30' width='40' height='40' rx='8' fill='none' stroke='black' stroke-width='6'/></svg>"
          />
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossorigin="anonymous"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
          <title>Loop — generate beautiful one-page sites</title>
          <meta
            name="description"
            content="Describe what you want. Get a designed, self-contained one-page site in seconds. Version it, export it, own it."
          />
          {assets}
        </head>
        <body id="app" class="min-h-screen">
          {children}
          {scripts}
        </body>
      </html>
    )}
  />
));
