# Recipendium

## Live URL

The application is deployed and available at: https://ff-web-jh1330.azurewebsites.net/

## Database startup

The application applies EF Core migrations at startup and stops if a migration fails. Configure `ConnectionStrings:DefaultConnection` using user secrets or an environment variable; do not commit credentials. If startup reports that `Category` already exists, the selected database has an existing schema but EF does not have the corresponding migration history. If Identity reports missing `Permission` or `SiteUserID` columns, the database schema and recorded migration history are out of sync. Do not delete the database, add columns blindly, or mark migrations as applied without verifying their full effects.

For a fresh local database, point `ConnectionStrings__DefaultConnection` to a **different, empty** SQL Server database and create the legacy `dbo.SiteUser` table before starting the application; the mapping migration reuses this table rather than creating or copying it. The app then creates its other schema, but existing recipes and users are not copied. The minimum table shape required is:

```sql
CREATE TABLE dbo.SiteUser (
    UserID bigint NOT NULL PRIMARY KEY,
    Permission nvarchar(6) NOT NULL
);
```

To retain an existing database, back it up and stop all application instances first. Compare its schema with `Migrations/20261107004030_InitialCreate.cs`, including all three tables, columns, types, nullability, identity settings, keys, foreign keys, indexes and defaults. If it differs, reconcile the schema deliberately before proceeding. Also inspect `Migrations/20261107004038_AddIdentity.cs`: existing or partially existing Identity tables must be reconciled separately, or the next migration can fail as well.

Only after confirming that the **entire** initial schema matches, connect to the correct database and record the initial migration in `dbo.__EFMigrationsHistory` (the failed startup normally creates this table):

```sql
INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion)
VALUES (N'20261107004030_InitialCreate', N'10.0.14');
```

Check that this row is not already present before inserting it. Restart the application so EF can apply the remaining migrations. If Identity tables already exist, do not mark `AddIdentity` as applied unless its entire schema has also been verified against that migration; seek a database-specific reconciliation if it does not match. Baseline only migrations whose full effects are already present.

## Identity and SiteUser mapping

`AddIdentitySiteUserMapping` adds a nullable, unique `AspNetUsers.SiteUserID` foreign key to `SiteUser.UserID`. No Identity accounts are matched or backfilled automatically. After verifying which legacy `SiteUser` row belongs to an Identity account, set the link explicitly:

```sql
UPDATE dbo.AspNetUsers
SET SiteUserID = 123 -- verified SiteUser.UserID
WHERE Id = N'<verified Identity user ID>';
```

Only a linked `SiteUser` row whose `Permission` is `admin` grants the Admin role. Unlinked accounts remain non-admin; the old `AspNetUsers.Permission` value and Identity role assignments are not used for authorization. Do not assign a link based only on a guessed username or email match.

## Recipe API

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/recipes` | Public |
| `GET` | `/api/recipes/{id}` | Public |
| `POST` | `/api/recipes` | Authenticated non-Admin users |
| `DELETE` | `/api/recipes/{id}` | Admin only |

## Three Things Fixed and Implemented

### 1. Custom Front Door (Home Page)

Replaced the default ASP.NET template home page with a custom branded welcome page for Recipendium. The home page features:

- Custom welcome component with the app name "Recipendium" and a description
- Navigation buttons to browse recipes and categories
- Custom layout with branded title, header navigation, and footer

**Files modified:** `Views/Home/Index.cshtml`, `wwwroot/js/components/HomeComponent.js`, `Views/Shared/_Layout.cshtml`

### 2. Error Handling

Implemented comprehensive error handling so visitors never see raw server errors or blank pages:

- Configured `UseExceptionHandler` in `Program.cs` to redirect unhandled exceptions to a friendly error page
- Added `UseStatusCodePagesWithReExecute` to handle 404 and other status codes gracefully
- Created `Error.cshtml` view that displays user-friendly messages based on the error type
- Controllers return `NotFound()` when a recipe or category ID doesn't exist

**Files modified:** `Program.cs`, `Controllers/HomeController.cs`, `Views/Home/Error.cshtml`

### 3. Empty List Messages

Added meaningful messages and call-to-action buttons when lists are empty, so users always have guidance on what to do next:

- Recipe index displays a "no recipes" message with an "Add a Recipe" button when the database is empty
- Category index displays a "no categories" message with an "Add a Category" button when the database is empty
- Recipe details page shows a message when ingredients are missing, with a link to edit the recipe
- Recipe details page shows a message when instructions are missing, with a link to edit the recipe
- Recipe form displays a warning banner when no categories exist, with a "Create Category" button

**Files modified:** `wwwroot/js/components/RecipeIndexComponent.js`, `wwwroot/js/components/CategoryIndexComponent.js`, `Views/Recipe/Details.cshtml`, `wwwroot/js/components/RecipeFormComponent.js`
