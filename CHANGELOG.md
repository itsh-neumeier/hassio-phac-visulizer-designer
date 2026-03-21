# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.4] - 2026-03-21

### Fixed
- Kept the bootstrap fallback visible until the designer actually completed its first render, preventing premature blank screens when the frontend bundle initializes but fails before painting useful UI.

## [0.1.3] - 2026-03-21

### Fixed
- Added a visible bootstrap loading state and on-page frontend error diagnostics so the add-on no longer fails as a silent blank page when the browser-side bundle hits a runtime problem.

## [0.1.2] - 2026-03-21

### Fixed
- Removed the invalid `webui` ingress placeholder from the add-on config and switched to a compliant `watchdog` endpoint for better Home Assistant App Store compatibility.
- Added an add-on local changelog file inside the app folder to better match the documented app repository structure.

## [0.1.1] - 2026-03-21

### Fixed
- Added the missing explicit `@eslint/js` dev dependency for the frontend so ESLint flat-config imports keep working during Dependabot upgrade CI, including `eslint@10.x` merge tests.

## [0.1.0] - 2026-03-21

### Added
- Initial custom Home Assistant add-on repository for the PHAC Visulizer Designer.
- Ingress-enabled add-on that serves the visual SHK designer directly inside Home Assistant.
- Python API bridge that loads Home Assistant entities through the Supervisor token instead of browser-side long-lived tokens.
- Dedicated frontend build pipeline with relative asset paths for Ingress compatibility.
- GitHub Actions for CI and tagged release packaging.
