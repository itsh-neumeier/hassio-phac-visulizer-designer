# Changelog

All notable changes to this add-on will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.4] - 2026-03-21

### Fixed
- Kept the bootstrap fallback visible until the designer completed its first successful render.

## [0.1.3] - 2026-03-21

### Fixed
- Added a visible bootstrap loading state and on-page frontend error diagnostics for blank-screen troubleshooting.

## [0.1.2] - 2026-03-21

### Fixed
- Removed the invalid `webui` ingress placeholder from `config.yaml`.
- Added a watchdog endpoint for add-on health checks.

## [0.1.1] - 2026-03-21

### Fixed
- Added the missing explicit `@eslint/js` dependency for frontend CI compatibility.
- Preserved the original caught error as `cause` during config validation rethrows.

## [0.1.0] - 2026-03-21

### Added
- Initial production release of the PHAC Visulizer Designer add-on.
