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

## Preview

With Ruby and Bundler:

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## License

The documentation is licensed under the GNU General Public License, version 2 or later, like the plugin. Inter, the typeface in `assets/fonts/`, is licensed under the SIL Open Font License (`assets/fonts/Inter-OFL.txt`).
