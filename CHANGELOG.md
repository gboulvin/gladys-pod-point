# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- A Pod Point server that never answers no longer blocks the integration for up to five minutes: every request now gives up after 15 seconds.

## [1.1.0] - 2026-12-19

### Added

- Pod Point cloud integration: one device per charging station, with the "Allow charging" switch and the "Vehicle plugged in" and "Charging" sensors.
- Scene triggers "Charge started" and "Charge stopped", scene actions "Charge now" and "Follow the charge schedule", and the "Pod Point stations" dashboard widget.
- "Test the connection" button in the Configuration screen; the connection status reports an unreachable account.
- Manifest texts and documentation in English, French, German and Spanish; new cover image.

### Changed

- The SDK is already at its latest version (0.16.1).

### Removed

- The demo devices, weather example and their tests, manifest entries and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-pod-point/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-pod-point/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-pod-point/releases/tag/v1.1.0
