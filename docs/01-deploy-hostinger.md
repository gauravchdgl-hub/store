# 1. Deploy on Hostinger

## What you need
- A Hostinger plan that supports **Node.js Web Apps**.
- A MySQL database. Yours is `u178283279_desistores`.
- The GitHub repository `gauravchdgl-hub/store`. Keep it **private**.

## First install
1. **Database:** hPanel → Databases → MySQL Databases.
   - Create a database, a user and a password.
   - Write all three down.
2. **Web app:** hPanel → Websites → Add website → **Node.js Apps** → **Import Git repository**.
   - Connect GitHub and choose the repository and the `main` branch.
   - Fill in the build settings:

   | Setting | Value |
   |---|---|
   | Framework preset | **Express** (not Next.js) |
   | Node version | 22.x |
   | Build command | `npm run build` |
   | Entry file | `server.js` |
   | Output directory | leave empty |

3. **Environment variables:** add at least these four. The full list is in [guide 2](02-environment-variables.md).

   | Variable | Example |
   |---|---|
   | `DATABASE_URL` | `mysql://USER:PASSWORD@127.0.0.1:3306/u178283279_desistores` |
   | `APP_SECRET` | 40+ random characters (keeps logins safe; never change it later) |
   | `PUBLIC_URL` | `https://desistoreeurope.store` |
   | `NODE_ENV` | `production` |

   If the password contains special characters, URL-encode them: `@` → `%40`, `#` → `%23`, `:` → `%3A`, `/` → `%2F`.
4. Press **Deploy**. On its first start, the app creates all the database tables.
5. **Domain and SSL:** connect `desistoreeurope.store` (and `www.`) to the app and turn on the free SSL certificate.
6. Open `https://desistoreeurope.store/admin` and create your admin account.
7. Optional: **Admin → Settings → Import** loads a Shopify product CSV.

## Updating the live site
Every update follows the same three steps:
1. Copy the new or changed files into your local project folder.
   - If you received a zip, extract it **into** the project folder and let it replace the files.
   - In PowerShell: `Expand-Archive -Path "C:\Users\Gaurav\Downloads\update.zip" -DestinationPath . -Force`
2. Push the changes:
   ```powershell
   cd C:\Users\Gaurav\Downloads\yamuna-store
   git pull
   git add -A
   git commit -m "What changed"
   git push
   ```
3. Hostinger builds and restarts the app. If auto-deploy is off, press **Redeploy** in hPanel. Then hard-refresh the site with **Ctrl + Shift + R**.

### If `git push` is rejected
The message *"Updates were rejected because the remote contains work that you do not have locally"* means GitHub has commits that your folder does not have. For example, a file was edited on github.com.
```powershell
git pull --no-rebase
git push
```
- If `git pull` opens an editor for the merge message, save and close it. To use Notepad instead of vim from now on, run `git config --global core.editor notepad`.
- **Never force-push** (`git push -f`): it deletes the work that is on GitHub.

## Database changes
You never run SQL by hand. On every start the server:
- creates missing tables and columns, and
- runs the one-time data updates (for example the "Desi Store" rename).

The data already in your database is kept.

## Backups
- hPanel → Databases → **phpMyAdmin → Export**, or use Hostinger's automatic backups.
- Uploaded pictures are stored inside the database, so one database backup contains everything.

## Bigger traffic
The shared Web App plan is enough to launch. For heavy ad traffic, move to a Hostinger VPS (KVM 2 or bigger) and run `pm2 start server.js -i max`, which uses all CPU cores.
