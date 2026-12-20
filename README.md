# OpenID Connect Generic Client documentation

Source for https://oidc-wp.github.io/, the documentation for the [OpenID Connect Generic Client](https://github.com/oidc-wp/openid-connect-generic) WordPress plugin. It replaces the plugin's GitHub wiki.

GitHub Pages builds the site with Jekyll and the [Just the Docs](https://just-the-docs.com/) theme. Every push to `main` publishes it.

## Branches

- `main` is the live site and describes the released plugin.
- `release/<version>` holds documentation for a version that isn't released yet. It is merged into `main` when that version is released.

Fixes to the live documentation go to `main`, and are merged into any open `release/<version>` branch.

## Editing

- Pages are Markdown files. The folders follow the navigation: `configure/`, `identity-providers/`, `troubleshooting/` and `extend/`.
- Each page starts with front matter: `title`, `parent` for pages inside a section, and `nav_order`.
- Link to other pages with relative links to their `.md` files, such as `[Settings Reference](../configure/settings.md#use-pkce)`.
- Don't rename a page without adding its old URL to `redirect_from` in its front matter.
- Wrap code samples that contain `{{` or `{%` in `{% raw %}` and `{% endraw %}`.

## Style

- Inline code, setting values, file names, URLs shown as examples and placeholders go in backticks: `wp-config.php`, `https://example.com/openid-connect-authorize`.
- Off-site URLs are links with descriptive text, never bare URLs or "here".
- Bullets that start with a label separate it with a colon and bold it: `- **Client Secret**: ...`.
- Example domains use `example.com` (or `.example`), never real or made-up domains.
- Write in the second person ("you"); community guides included.
- Name products by their current names, adding the old name where people search for it: Microsoft Entra ID (formerly Azure AD).
- Screenshots need alt text that describes what they show.

### Callouts

A blockquote preceded by a callout class. With `-title`, the first line is the title:

```markdown
{: .warning-title }
> Security Warning
>
> - First point
```

- `note` (purple): useful background.
- `important` (blue): consequences to understand before changing something, such as security implications.
- `warning` (red): actions that can break a site or weaken its security.

### Settings Reference entries

Copy this for a new setting in `configure/settings.md`. Keep the table rows in this order; use `None` when a setting has no constant and `—` when an example value doesn't apply. Put examples that need more than a value (a `define()` snippet, a hook) below the table.

```markdown
### Setting Label

| Setting Name | `setting_key` |
|---|---|
| Purpose | One sentence on what the setting does. |
| Environment Variable | `OIDC_SETTING_KEY` |
| Location | Settings > OpenID Connect Client > Client Settings |
| Default Value | `default` |
| Example Value | `value` — what it does<br>`another` — what it does |
{: .setting }

**Notes:**
- Since 3.x.0
- Anything else worth knowing

**Related Settings:** [Other Setting](#other-setting)

---
```

## Preview

With Ruby and Bundler:

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## License

The documentation is licensed under the GNU General Public License, version 2 or later, like the plugin. Inter, the typeface in `assets/fonts/`, is licensed under the SIL Open Font License (`assets/fonts/Inter-OFL.txt`).
