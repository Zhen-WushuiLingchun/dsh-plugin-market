# Repository Preview Design

## Goal and interaction

The plugin market keeps one right-side drawer and adds two internal views: the existing search results list and a repository detail view. A repository name and a new “预览” action both open the detail view without navigating away from DSH. The detail header contains a clearly labelled “返回插件市场” button; returning restores the query, loaded results, result count, notice state, and list scroll position. The close button continues to close the whole overlay from either view. Opening the external GitHub page remains available as a secondary action, and installation remains available in both list and detail views.

The detail view is deliberately narrower than a GitHub clone. It shows the repository identity, description, language, stars, forks, open issues, topics, default branch, license, and update time, followed by the repository README. Loading is lazy: search does not fetch thirty README files. Selecting one result fetches only that repository’s metadata and README. A failed detail request stays inside the drawer, displays a retryable error, and always preserves the back path.

## Data and safety

The browser calls GitHub’s public REST API with `Accept: application/vnd.github+json`. Repository metadata comes from `/repos/{owner}/{repo}`. README content comes from `/repos/{owner}/{repo}/readme` as JSON so the client can decode its Base64 content and retain the README path for correct relative links; a missing README becomes an explicit empty state rather than a detail failure. Names are derived from search results and encoded per path segment before constructing URLs.

README rendering is intentionally non-HTML. The client provides a compact, dependency-free Markdown presentation that renders headings, paragraphs, lists, fenced code, inline code, links, and images as React elements. Raw HTML is shown as text and is never injected with `dangerouslySetInnerHTML`. Links receive `target="_blank"` and `rel="noopener noreferrer"`; relative README URLs are resolved against the repository’s GitHub/blob or raw-content base. Unsafe URL schemes are rejected, and inline images are limited to GitHub-controlled image hosts so an arbitrary README cannot silently load a third-party tracking pixel inside DSH. Other image URLs remain available as ordinary external links. This preserves useful project content while avoiding script execution or unexpected third-party requests inside the DSH shell.

## State, accessibility, and testing

Search state remains owned by `MarketPanel`. Detail state consists of the selected search item, loading/error/data fields, and the saved list scroll offset. The result scroller is referenced with `useRef`; selection records `scrollTop`, and returning restores it in a layout effect. A request sequence token prevents a slow earlier response from overwriting a later selection.

Repository titles are real buttons with visible focus treatment, not clickable `div` elements. Back, retry, preview, install, GitHub, and close controls have explicit labels and button types. Tests cover repository-name validation, metadata normalization, README URL resolution, safe Markdown tokenization, and the built bundle registration. GUI verification covers opening the first result, observing README/detail metadata, returning to the same list, and closing the overlay.
