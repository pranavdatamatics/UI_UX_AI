

@ui @auth @access-control
Feature: Tiered Developer Onboarding and Access Management
  As a Developer Admin
  I want to authenticate securely via two-factor OTP and verify company identity
  So that I can access PAMS 2.0 and initiate project approvals while observing tier-specific role restrictions

  Background:
    Given the user navigates to the PAMS 2.0 Developer Portal login screen

  @ui @happy-path
  Scenario: Successful two-factor OTP authentication for a registered developer
    When the user submits valid corporate credentials with email "rajesh.m@acmebuilders.com"
    And the user enters matching mobile OTP "884120" and email OTP "552109"
    Then the user is redirected to "screen-developer-dashboard"
    And the system displays the "Developer Command & Monitoring Dashboard" with active project metrics

  @ui @validation
  Scenario: Duplicate PAN and CIN detection triggers 50% contact masking
    When the user registers a new organization with existing PAN "AAACB1234D" and CIN "U45200MH2010PTC205123"
    Then the system identifies a builder master match
    And the system displays an alert banner "Existing Organization Found"
    And existing primary contact phone "******4321" and email "r*****@acmebuilders.com" are masked by 50%
    And the user is prompted to link to the existing master file

  @ui @validation
  Scenario: Restricted Type A and B tier privileges block project publishing
    Given the authenticated user is assigned "Type A" builder tier
    When the user opens the "screen-developer-dashboard"
    Then the project submission action displays a status badge "Restricted Access: Legal & BD Verification Pending"
    And full commercial banking product applications remain disabled

#------------------------------------------------------------------------

@ui @project-wizard @rera
Feature: RERA-Driven & Manual Project Lead Creation Wizard
  As a Developer or Channel Partner
  I want to fetch RERA project data and assemble project configuration parameters
  So that master files, land titles, and building matrices are structured accurately for PAC appraisal

  Background:
    Given the user is authenticated and opens "screen-project-wizard"

  @ui @happy-path
  Scenario: Automated multi-RERA record ingestion and building matrix merging
    When the user enters primary RERA ID "PRM/KA/RERA/1251/310/PR/171015/000456"
    And the user clicks "Fetch RERA Details"
    And the user adds secondary RERA ID "PRM/KA/RERA/1251/310/PR/180220/000789" with merge option selected
    Then the wizard auto-populates land categorization as "Freehold"
    And the building matrix loads 4 distinct towers with unified unit counts
    And the virtual escrow prefix is generated automatically

  @ui @validation
  Scenario: Validation rejection on missing mandatory land transaction case codes
    When the user proceeds to Step 3 without selecting a "Land Transaction Case Code"
    And the user attempts to trigger "Review & Final Submit"
    Then the system highlights the missing case code dropdown with "Case code classification is mandatory"
    And the final submission button remains disabled

  @ui @happy-path @chunked-upload
  Scenario: Large master file and KYC chunked upload validation
    When the user navigates to Step 4 "KYC & Compliance Documents"
    And the user attaches a project blueprint file "master_plan_phase1.pdf" of size "850MB"
    Then the system initiates chunked resumable upload with progress bar
    And upon completion a green verified badge with timestamp is attached to the document slot

  @ui @responsive
  Scenario: Save draft state preservation across wizard steps on tablet devices
    Given the user is on a tablet viewport of 768px width
    When the user completes Step 2 rate schedules and clicks "Save Draft"
    Then a toast message confirms "Draft saved successfully"
    And refreshing the browser restores all entered rate schedule data without loss

#------------------------------------------------------------------------

@ui @progress @disbursement
Feature: Work Progress Tracking and Disbursement Simulation
  As a Developer Site Engineer
  I want to log milestone progress with geo-tagged media and simulate customer disbursements
  So that HDFC Technical Appraisers can trigger site inspections and release financial tranches

  Background:
    Given the user navigates to "screen-work-progress-tracker" for project "Orchid Heights Tower A"

  @ui @happy-path
  Scenario: Milestone update submission with mandatory media triggers technical appraisal task
    When the user selects stage milestone "RCC 14th Slab Completed"
    And the user uploads 3 site photographs "slab14_front.jpg", "slab14_east.jpg", "slab14_core.jpg"
    And the user attaches a 45-second site inspection video "walkthrough_14.mp4"
    And the user clicks "Submit Milestone Review"
    Then the milestone status is updated to "Under Technical Appraisal"
    And the system triggers an automated Technical Appraisal task in PAMS 2.0

  @ui @validation
  Scenario: Enforce Sale Deed registration declaration when progress reaches or exceeds 90 percent
    When the user updates the cumulative construction progress to "92%"
    And the user clicks "Simulate Projected Disbursement Release"
    Then a mandatory modal appears requiring "Sale Deed Registration Status Flag & Target Commencement Date"
    And the user cannot submit the milestone update without entering a valid prospective date

  @ui @happy-path
  Scenario: Accurate execution of tranche disbursement formula simulation
    Given the agreement cost is "5000000" and land cost is "1500000"
    And the demand percentage due is "0.80"
    And total prior disbursements fixed amount is "3200000"
    And customer own contribution paid is "1000000"
    When the user calculates projected disbursement on "screen-work-progress-tracker"
    Then the simulated net disbursement tranche is displayed as "1000000.00"
    And the calculation breakdown modal displays the statutory formula

#------------------------------------------------------------------------

@ui @query-console @pac
Feature: Interactive Query Resolution & Document Pendency Management
  As a Developer Admin
  I want to inspect and respond to PAC deficiency notes and submit document waivers
  So that legal and technical objections are resolved with a complete audit trail

  Background:
    Given the user is logged in and navigates to "screen-query-pendency-console"

  @ui @happy-path
  Scenario: Filter open technical queries and submit verified resolution documents
    When the user filters queries by domain "Technical Appraiser" and status "Open"
    And the user selects Query ID "QRY-TECH-8492"
    And the user uploads the revised structural stability certificate "cert_rev_v2.pdf"
    And the user enters response "Revised certificate addressing foundation depth attached"
    And the user clicks "Submit Query Clarification"
    Then Query ID "QRY-TECH-8492" status shifts to "In Review"
    And an automated notification is dispatched to the assigned PAC coordinator

  @ui @validation
  Scenario: Document waiver request requires mandatory formal justification text
    When the user chooses "Request Document Waiver" for pendency item "NOC from Pollution Control Board"
    And the user leaves the "Waiver Justification" text field empty
    And clicks "Confirm Waiver Submission"
    Then the field shows an error "Formal justification of minimum 50 characters is required"
    And the waiver request is not submitted

  @ui @accessibility
  Scenario: Screen accessibility check for screen readers and high contrast mode
    When the user toggles High Contrast Mode on "screen-query-pendency-console"
    Then all status tags meet the minimum WCAG 2.2 AA contrast ratio of 4.5:1
    And all interactive query resolution buttons contain aria-labels with Query ID and status

#------------------------------------------------------------------------

@ui @commercial-hub @sla
Feature: Customer Lead Sourcing, Inventory & Liability Hub
  As a Developer Admin
  I want to express interest in commercial banking products and submit bulk customer home loan leads
  So that financing tranches are integrated and banking support is dispatched within defined SLAs

  Background:
    Given the user is on "screen-developer-dashboard"

  @ui @happy-path @sla
  Scenario: Commercial liability interest triggers automated 3-hour business day SLA dispatch
    When the user clicks "Apply for Construction Finance ESCROW Account" in the liability launch grid at "02:15 PM"
    Then the system acknowledges the request with reference "REQ-LIAB-901"
    And an automated dispatch alert is scheduled to HDFC BD Manager Vikram Sharma with a 3-hour deadline of "05:15 PM"

  @ui @validation
  Scenario: Bulk lead spreadsheet validation rejects malformed records
    When the user uploads a bulk customer lead file "leads_q3_batch.xlsx" containing 120 valid rows and 3 rows with missing BSA codes
    Then the system displays a pre-import summary flagging 3 invalid rows
    And provides a downloadable error report detailing missing mandatory BSA codes
    And allows the developer to import the 120 valid records selectively
