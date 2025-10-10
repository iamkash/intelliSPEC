# Module: Nondestructive Testing (NDT)

## Epic Overview
- Provide end-to-end orchestration for nondestructive testing campaigns across ultrasonic, radiographic, magnetic particle, and eddy current methods.
- Ensure traceable specimen handling, calibrated equipment usage, and automated defect recognition that integrates with inspection and integrity programs.

## Feature Breakdown
- Procedure library with versioned NDT techniques, acceptance criteria, and required qualifications delivered via template packs (global + tenant overrides).
- Equipment and consumable tracking with calibration status enforcement and lockout rules.
- Assisted interpretation using computer vision and signal processing pipelines for defect detection.
- Workflow automation for test sequencing, hold points, and reviewer approvals.
- Integration with digital radiography and phased array data capture, including edge compression pipelines.
- Compliance reporting covering standards such as ASME, API, and ISO 9712.

## Personas and Roles
- NDT Supervisor: assigns qualified technicians, equipment, and procedures, manages approvals.
- NDT Technician: executes tests in the field, captures media, interacts with AI guidance.
- Quality Reviewer: validates indications, calibrations, and approvals before release.
- Plant Owner / Asset Operator: oversees vendor performance, risk, and data-sharing policies across sites.
- Contractor Service Provider: delivers NDT work through delegated tenant spaces with scoped access.
- OEM / Coating & Paint Manufacturer Specialist: reviews results for product performance, provides remedial guidance via collaborative workflows.

## User Stories
1. As an NDT supervisor, I want to assign qualified technicians and required equipment to a test sequence so that compliance is assured before work begins.
2. As an NDT technician, I want automated defect highlighting on captured images and scans so that I can validate indications faster.
3. As a quality reviewer, I want to approve or reject NDT results with full evidence and calibration logs so that audit readiness is maintained.

## Functional Requirements
- The system shall enforce personnel qualification checks and flag gaps before scheduling work.
- The module shall ingest high-resolution imagery and waveform data, store it in tenant buckets, and run automated defect detection pipelines.
- The workflow shall require dual sign-off for critical findings and attach calibration certificates to each test record.
- APIs shall expose procedure definitions, test execution status, and result payloads for external systems.
- The module shall generate structured reports aligned with ASME and API standards for export.

## Non-Functional Requirements
- The module shall support upload of files up to 5 GB per test with resumable transfer and offline caching.
- Automated defect detection shall complete within 3 minutes for standard UT scans and 10 minutes for radiography sequences.
- Retention policies shall maintain raw NDT data for configurable periods with automated cold storage transitions.
- The module shall log every interpretation and override for traceability and analytics.

## Dependencies and Integration Points
- Shares asset hierarchy and inspection scheduling with the Inspections module.
- Requires integration with equipment calibration services from Mechanical Integrity.
- Publishes findings to Mechanical Integrity and Compliance modules for downstream action.
- Utilizes the media ingest pipeline and AI evaluation harnesses.

## Acceptance Criteria
- Only qualified technicians can start NDT jobs, and lockout prevents execution if calibration data is expired.
- Defect recognition suggestions present to technicians with probability scores and must be reviewed prior to finalization.
- Completed NDT packages include evidence, calibration, approvals, and are exportable to regulators without manual rework.
- Data lineage links every dataset to asset, procedure, personnel, and equipment metadata.

## Open Questions
- Which NDT modalities must be supported in the first release versus roadmap?
- Do customers require integration with specific OEM radiography review tools out of the box?
