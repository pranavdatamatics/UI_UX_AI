// PAMS 2.0 Developer Portal - Interactive Application Engine (v2)

(function() {
  'use strict';

  // Application State
  const state = {
    activeScreen: 'screen-developer-dashboard',
    isTypeARestricted: true,
    wizardStep: 1,
    wizardDraft: {
      primaryRera: 'PRM/KA/RERA/1251/310/PR/171015/000456',
      landCaseCode: '',
      rateScheduleSaved: false
    },
    queries: [
      {
        id: 'QRY-TECH-8492',
        domain: 'Technical Appraiser',
        officer: 'Sunita Rao (Technical Appraiser)',
        project: 'Orchid Heights Tower A',
        targetDoc: 'Structural Stability Certificate',
        deficiency: 'Foundation depth calculation in drawing DWG-F03 does not match geotech soil report borehole tests. Please submit updated structural stability certificate.',
        status: 'Open',
        timestamp: '2025-05-12 11:30 AM'
      },
      {
        id: 'QRY-LEGAL-7104',
        domain: 'Legal Appraiser',
        officer: 'Anand Kulkarni (Legal Appraiser)',
        project: 'Orchid Heights Tower B',
        targetDoc: 'NOC from Pollution Control Board',
        deficiency: 'Pollution control consent to establish CTE renewal copy is missing from Master File repository.',
        status: 'Open',
        timestamp: '2025-05-11 04:15 PM'
      },
      {
        id: 'QRY-BD-3310',
        domain: 'BD Sales',
        officer: 'Vikram Sharma (BD Manager)',
        project: 'Silver Oak Meadows',
        targetDoc: 'BSA Sourcing Code Roster',
        deficiency: 'Verified channel partner co-lending agreement annexure executed.',
        status: 'Resolved',
        timestamp: '2025-05-08 09:00 AM'
      }
    ],
    projects: [
      {
        name: 'Orchid Heights Tower A',
        caseCode: 'PRJ-BLR-2024-8901',
        rera: 'PRM/KA/RERA/1251/310/PR/171015/000456',
        location: 'Bengaluru East / 80 Units',
        stage: 'RCC 14th Slab Completed (65%)',
        status: 'Under Technical Appraisal'
      },
      {
        name: 'Orchid Heights Tower B',
        caseCode: 'PRJ-BLR-2024-8902',
        rera: 'PRM/KA/RERA/1251/310/PR/180220/000789',
        location: 'Bengaluru East / 80 Units',
        stage: 'RCC 7th Slab (40%)',
        status: 'In Review'
      },
      {
        name: 'Silver Oak Meadows Phase 1',
        caseCode: 'PRJ-PUN-2023-4120',
        rera: 'P52100021345',
        location: 'Pune West / 120 Units',
        stage: 'Possession Ready (95%)',
        status: 'Approved'
      }
    ],
    slaDeadline: new Date(Date.now() + 2 * 60 * 60 * 1000 + 57 * 60 * 1000), // Exactly 02h 57m initialized
    isLiabilityCollapsed: false
  };

  // Accessible Announcement
  function announceLive(message) {
    const liveRegion = document.getElementById('accessibleLiveRegion');
    if (liveRegion) {
      liveRegion.textContent = message;
    }
  }

  // Toast Notification System
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
      <span>${message}</span>
      <button type="button" style="background:none;border:none;color:#FFF;cursor:pointer;font-size:1.1rem;" aria-label="Dismiss">&times;</button>
    `;
    toast.querySelector('button').onclick = () => toast.remove();
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
    announceLive(message);
  }

  // Screen / Tab Switching
  function switchScreen(targetScreenId) {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
      const isTarget = tab.dataset.target === targetScreenId;
      tab.classList.toggle('active', isTarget);
      tab.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    const screens = document.querySelectorAll('.portal-screen');
    screens.forEach(screen => {
      const isTarget = screen.id === targetScreenId;
      screen.classList.toggle('active', isTarget);
    });

    state.activeScreen = targetScreenId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Render Project Pipeline Table with Sticky Columns Pinning
  function renderProjectsTable(searchTerm = '') {
    const tbody = document.getElementById('projectsTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const filtered = state.projects.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.caseCode.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">No projects matched filter criteria</td></tr>`;
      return;
    }

    filtered.forEach(p => {
      const tr = document.createElement('tr');
      let badgeClass = 'neutral';
      if (p.status.includes('Approved')) badgeClass = 'success';
      else if (p.status.includes('Appraisal') || p.status.includes('Review')) badgeClass = 'warning';

      tr.innerHTML = `
        <td class="td-pinned-left">
          <strong>${p.name}</strong>
          <div class="form-hint">${p.caseCode}</div>
        </td>
        <td><code class="code-token">${p.rera}</code></td>
        <td>${p.location}</td>
        <td>${p.stage}</td>
        <td><span class="status-pill ${badgeClass}">${p.status}</span></td>
        <td class="td-pinned-right">
          <button class="btn-outline btn-sm btn-action-view" data-project="${p.name}" type="button" aria-label="Inspect details for ${p.name}">Inspect</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Render Query Table
  function renderQueryTable(domainFilter = 'ALL', statusFilter = 'ALL') {
    const tbody = document.getElementById('queryTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const filtered = state.queries.filter(q => {
      const matchDomain = (domainFilter === 'ALL') || (q.domain === domainFilter);
      const matchStatus = (statusFilter === 'ALL') || (q.status === statusFilter);
      return matchDomain && matchStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;">No queries found for selected filters</td></tr>`;
      return;
    }

    filtered.forEach(q => {
      const tr = document.createElement('tr');
      let pillClass = 'warning';
      if (q.status === 'Resolved') pillClass = 'success';
      if (q.status === 'Waived') pillClass = 'neutral';
      if (q.status === 'In Review') pillClass = 'primary';

      tr.innerHTML = `
        <td><strong>${q.id}</strong></td>
        <td>${q.domain}</td>
        <td>${q.project}</td>
        <td>${q.deficiency.substring(0, 52)}...</td>
        <td><span class="status-pill ${pillClass}">${q.status}</span></td>
        <td>
          <button class="btn-outline btn-sm btn-select-query" data-qid="${q.id}" type="button" aria-label="Select Query ID ${q.id} for resolution">
            Select
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Update metrics
    const openCount = state.queries.filter(q => q.status === 'Open').length;
    const openBadge = document.getElementById('openQueryCountBadge');
    const openText = document.getElementById('openCountText');
    const kpiPending = document.getElementById('kpiPendingQueries');
    if (openBadge) openBadge.textContent = openCount;
    if (openText) openText.textContent = openCount;
    if (kpiPending) kpiPending.innerHTML = `${openCount} <span class="kpi-sub">Action Required</span>`;
  }

  // Populate Query Details Drawer
  function selectActiveQuery(qid) {
    const query = state.queries.find(q => q.id === qid);
    if (!query) return;

    document.getElementById('activeQueryDomain').textContent = query.domain;
    document.getElementById('activeQueryId').textContent = query.id;
    document.getElementById('activeQueryDeficiencyText').textContent = query.deficiency;
    
    const statusBadge = document.getElementById('activeQueryStatusBadge');
    statusBadge.textContent = query.status;
    statusBadge.className = `status-pill ${query.status === 'Resolved' ? 'success' : query.status === 'In Review' ? 'primary' : 'warning'}`;

    // Dynamic aria-label on submit clarify button
    const clarifyBtn = document.getElementById('btnSubmitQueryResolution');
    if (clarifyBtn) {
      clarifyBtn.setAttribute('aria-label', `Submit Query Clarification for ${query.id}`);
    }
    showToast(`Loaded query details for ${query.id}`, 'neutral');
  }

  // Progressive Stepper Indicator Navigation Controller
  function setWizardStep(stepNumber) {
    state.wizardStep = stepNumber;
    const nodes = document.querySelectorAll('.step-node');
    nodes.forEach(node => {
      const n = parseInt(node.dataset.step, 10);
      node.classList.toggle('active', n === stepNumber);
      node.classList.toggle('completed', n < stepNumber);
      node.setAttribute('aria-selected', n === stepNumber ? 'true' : 'false');
    });

    for (let i = 1; i <= 4; i++) {
      const pane = document.getElementById(`stepPane${i}`);
      if (pane) pane.classList.toggle('active', i === stepNumber);
    }

    const prevBtn = document.getElementById('btnWizardPrev');
    const nextBtn = document.getElementById('btnWizardNext');
    const submitBtn = document.getElementById('btnWizardSubmit');

    if (prevBtn) prevBtn.disabled = (stepNumber === 1);
    if (nextBtn) nextBtn.style.display = (stepNumber === 4 ? 'none' : 'inline-flex');
    if (submitBtn) submitBtn.style.display = (stepNumber === 4 ? 'inline-flex' : 'none');
  }

  // SLA Countdown Engine (Displays format: '02h 57m')
  function initSlaTimer() {
    const countdownEl = document.getElementById('slaCountdownText');
    const slaPill = document.getElementById('slaPillContainer');

    function update() {
      const diff = state.slaDeadline - new Date();
      if (diff <= 0) {
        countdownEl.textContent = 'EXPIRED';
        if (slaPill) slaPill.classList.add('warning');
        return;
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      countdownEl.textContent = `0${hours}h ${mins < 10 ? '0' : ''}${mins}m`;
    }

    update();
    setInterval(update, 30000);
  }

  // Wire All Event Listeners on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', () => {
    // Setup initial components
    renderProjectsTable();
    renderQueryTable();
    initSlaTimer();

    // 1. Navigation Tab Switching
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        switchScreen(tab.dataset.target);
      });
    });

    // 2. High Contrast Mode Toggle
    const contrastToggle = document.getElementById('contrastToggle');
    contrastToggle.addEventListener('click', () => {
      const isHc = document.body.classList.toggle('high-contrast');
      contrastToggle.setAttribute('aria-pressed', isHc ? 'true' : 'false');
      showToast(`High Contrast Mode ${isHc ? 'Activated' : 'Deactivated'}`, 'neutral');
    });

    // 3. Quick Action: Create New Project
    document.getElementById('btnQuickNewProject').addEventListener('click', () => {
      switchScreen('screen-project-wizard');
    });

    // 4. Duplicate Master Banner Actions
    const linkMasterBtn = document.getElementById('btnLinkMaster');
    if (linkMasterBtn) {
      linkMasterBtn.addEventListener('click', () => {
        showToast('Successfully linked entity to Group Master GRP-HDFC-8821', 'success');
        document.getElementById('duplicateMasterBanner').style.display = 'none';
      });
    }
    const dismissBannerBtn = document.getElementById('btnDismissBanner');
    if (dismissBannerBtn) {
      dismissBannerBtn.addEventListener('click', () => {
        document.getElementById('duplicateMasterBanner').style.display = 'none';
      });
    }

    // 5. Collapsible Commercial Banking Liability Panel Toggle
    const btnToggleLiability = document.getElementById('btnToggleLiabilityPane');
    const dashboardGrid = document.getElementById('dashboardGridDual');
    const toggleText = document.getElementById('toggleLiabilityText');
    const toggleIcon = document.getElementById('toggleLiabilityIcon');

    if (btnToggleLiability && dashboardGrid) {
      btnToggleLiability.addEventListener('click', () => {
        state.isLiabilityCollapsed = !state.isLiabilityCollapsed;
        dashboardGrid.classList.toggle('hub-collapsed', state.isLiabilityCollapsed);
        btnToggleLiability.setAttribute('aria-expanded', state.isLiabilityCollapsed ? 'false' : 'true');
        if (toggleText) toggleText.textContent = state.isLiabilityCollapsed ? 'Show Hub' : 'Hide Hub';
        if (toggleIcon) toggleIcon.textContent = state.isLiabilityCollapsed ? '◻' : '◨';
        showToast(state.isLiabilityCollapsed ? 'Commercial Banking Hub minimized' : 'Commercial Banking Hub expanded', 'neutral');
      });
    }

    // 6. Commercial Liability 1-Click Dispatch & 3-Hour SLA Trigger
    document.querySelectorAll('.apply-liability-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const prod = e.target.dataset.product;
        const resultBox = document.getElementById('slaDispatchResult');
        const metaText = document.getElementById('dispatchMetaText');
        
        const deadlineTime = new Date(Date.now() + 3 * 60 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        resultBox.style.display = 'block';
        metaText.textContent = `Reference: REQ-LIAB-901 (${prod}) | Automated dispatch scheduled to BD Manager Vikram Sharma with 3-hour SLA deadline of ${deadlineTime}.`;
        
        showToast(`Request REQ-LIAB-901 for ${prod} logged with 3-hour SLA!`, 'success');
      });
    });

    // 7. Search Filter in Projects Table
    const searchInput = document.getElementById('projectSearchInput');
    searchInput.addEventListener('input', (e) => {
      renderProjectsTable(e.target.value);
    });

    // 8. Wizard RERA Fetch & Merge Interactions
    const btnFetchRera = document.getElementById('btnFetchRera');
    btnFetchRera.addEventListener('click', () => {
      const card = document.getElementById('reraSnapshot');
      card.style.display = 'block';
      showToast('Fetched RERA details for PRM/KA/RERA/1251/310/PR/171015/000456', 'success');
    });

    const btnMergeRera = document.getElementById('btnMergeRera');
    btnMergeRera.addEventListener('click', () => {
      const secInput = document.getElementById('secondaryReraId');
      secInput.value = 'PRM/KA/RERA/1251/310/PR/180220/000789';
      const card = document.getElementById('reraSnapshot');
      card.style.display = 'block';
      document.getElementById('snapTowers').textContent = '4 distinct towers with unified unit counts';
      showToast('Secondary RERA record merged. Building matrix updated.', 'success');
    });

    // 9. Wizard Stepper Buttons & Validation Guardrail (Case Code)
    const btnWizardPrev = document.getElementById('btnWizardPrev');
    const btnWizardNext = document.getElementById('btnWizardNext');
    const btnWizardSubmit = document.getElementById('btnWizardSubmit');
    const landCaseSelect = document.getElementById('landCaseCodeSelect');
    const landCaseGroup = document.getElementById('landCaseCodeGroup');

    document.querySelectorAll('.step-node').forEach(node => {
      node.addEventListener('click', () => {
        setWizardStep(parseInt(node.dataset.step, 10));
      });
    });

    btnWizardPrev.addEventListener('click', () => {
      if (state.wizardStep > 1) setWizardStep(state.wizardStep - 1);
    });

    btnWizardNext.addEventListener('click', () => {
      if (state.wizardStep < 4) setWizardStep(state.wizardStep + 1);
    });

    // Validation Guardrail on Final Submit: Step 3 Land Case Code is mandatory
    btnWizardSubmit.addEventListener('click', () => {
      if (!landCaseSelect.value) {
        setWizardStep(3);
        landCaseGroup.classList.add('has-error');
        landCaseSelect.focus();
        showToast('Validation Failed: Case code classification is mandatory', 'danger');
        return;
      }
      landCaseGroup.classList.remove('has-error');
      
      if (state.isTypeARestricted) {
        showToast('Restricted Access: Legal & BD Verification Pending in PAMS 2.0. Application queued for underwriting.', 'warning');
      } else {
        showToast('Project Master submitted successfully to PAC!', 'success');
      }
    });

    // 10. Save Draft State Preservation
    document.getElementById('btnSaveDraft').addEventListener('click', () => {
      state.wizardDraft.landCaseCode = landCaseSelect.value;
      state.wizardDraft.rateScheduleSaved = true;
      showToast('Draft saved successfully', 'success');
    });

    // 11. Advanced Chunk-by-Chunk Resumable Progress Visualizer
    const btnBrowseMasterFile = document.getElementById('btnBrowseMasterFile');
    const uploadWidget = document.getElementById('uploadProgressWidget');
    const simProgressFill = document.getElementById('simProgressFill');
    const simPercentText = document.getElementById('simPercentText');
    const simStatusText = document.getElementById('simProgressStatus');
    const blocksContainer = document.getElementById('chunksBlockContainer');
    const manifest = document.getElementById('masterDocsManifest');

    function setupChunkBlocks() {
      blocksContainer.innerHTML = '';
      for (let i = 1; i <= 10; i++) {
        const block = document.createElement('div');
        block.className = 'chunk-block';
        block.id = `chunkBlock${i}`;
        block.title = `Chunk ${i} of 10 (85MB)`;
        blocksContainer.appendChild(block);
      }
    }

    function triggerSimulatedChunkedUpload(fileName = 'master_plan_phase1.pdf', fileSize = '850 MB') {
      uploadWidget.style.display = 'block';
      setupChunkBlocks();
      document.getElementById('simFileName').textContent = fileName;
      document.getElementById('simFileSize').textContent = fileSize;

      let currentChunk = 0;
      const totalChunks = 10;
      const interval = setInterval(() => {
        currentChunk++;
        const progressPercent = Math.round((currentChunk / totalChunks) * 100);
        simProgressFill.style.width = progressPercent + '%';
        simPercentText.textContent = progressPercent + '%';
        simStatusText.textContent = `Chunk ${currentChunk} of ${totalChunks} (85MB chunks) uploading & SHA-256 verifying...`;
        
        const block = document.getElementById(`chunkBlock${currentChunk}`);
        if (block) {
          block.classList.remove('uploading');
          block.classList.add('uploaded');
        }

        if (currentChunk < totalChunks) {
          const nextBlock = document.getElementById(`chunkBlock${currentChunk + 1}`);
          if (nextBlock) nextBlock.classList.add('uploading');
        }
        
        if (currentChunk >= totalChunks) {
          clearInterval(interval);
          simStatusText.textContent = 'Upload Completed. All 10 Chunks Assembled & Integrity Hash Verified!';
          const newDoc = document.createElement('li');
          newDoc.className = 'doc-item verified';
          newDoc.innerHTML = `
            <span class="doc-icon">📄</span>
            <span class="doc-name">${fileName} (${fileSize})</span>
            <span class="badge-verified">✓ Verified Attached</span>
          `;
          manifest.appendChild(newDoc);
          showToast(`Chunked upload of ${fileName} completed & verified!`, 'success');
        }
      }, 250);
    }

    btnBrowseMasterFile.addEventListener('click', () => {
      triggerSimulatedChunkedUpload('master_plan_phase1.pdf', '850 MB');
    });

    // 12. Work Progress Tracker: Milestone Slider, 90% Sale Deed Gate & Media
    const progressRange = document.getElementById('progressPercentRange');
    const progressGaugeLabel = document.getElementById('progressGaugeLabel');
    const saleDeedModal = document.getElementById('saleDeedModal');
    const milestoneStatus = document.getElementById('milestoneCurrentStatus');

    progressRange.addEventListener('input', (e) => {
      const val = e.target.value;
      progressGaugeLabel.textContent = `${val}%`;
    });

    document.getElementById('btnSubmitMilestoneReview').addEventListener('click', () => {
      milestoneStatus.textContent = 'Status: Under Technical Appraisal';
      milestoneStatus.className = 'status-pill warning';
      showToast('Milestone submitted! Automated Technical Appraisal (TA) task triggered in PAMS 2.0.', 'success');
    });

    document.getElementById('btnSimulateDisbursement').addEventListener('click', () => {
      const progressVal = parseInt(progressRange.value, 10);
      if (progressVal >= 90) {
        saleDeedModal.style.display = 'flex';
        return;
      }
      executeDisbursementFormula();
    });

    function executeDisbursementFormula() {
      const agree = parseFloat(document.getElementById('calcAgreementCost').value) || 0;
      const land = parseFloat(document.getElementById('calcLandCost').value) || 0;
      const demandRatio = parseFloat(document.getElementById('calcDemandDue').value) || 0;
      const prior = parseFloat(document.getElementById('calcPriorDisbursed').value) || 0;
      const equity = parseFloat(document.getElementById('calcCustomerEquity').value) || 0;

      const grossMilestone = (agree + land) * demandRatio;
      const netDisbursement = grossMilestone - prior - equity;
      
      document.getElementById('calcDisbursementResult').textContent = Number(netDisbursement.toFixed(2)).toLocaleString('en-IN', { minimumFractionDigits: 2 });
      showToast(`Simulated net disbursement calculated: ₹${netDisbursement.toFixed(2)}`, 'success');
    }

    // Sale Deed Modal Actions
    document.getElementById('btnCloseSaleDeedModal').onclick = () => { saleDeedModal.style.display = 'none'; };
    document.getElementById('btnCancelSaleDeed').onclick = () => { saleDeedModal.style.display = 'none'; };
    
    document.getElementById('saleDeedForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const dateVal = document.getElementById('saleDeedTargetDate').value;
      if (!dateVal) {
        document.getElementById('saleDeedDateError').style.display = 'block';
        return;
      }
      document.getElementById('saleDeedDateError').style.display = 'none';
      saleDeedModal.style.display = 'none';
      executeDisbursementFormula();
      showToast('Sale Deed Registration commitment confirmed.', 'success');
    });

    // 13. PAC Query Console Domain & Status Filtering
    let currentDomainFilter = 'ALL';
    let currentStatusFilter = 'ALL';

    document.querySelectorAll('[data-filter-domain]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter-domain]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentDomainFilter = btn.dataset.filterDomain;
        renderQueryTable(currentDomainFilter, currentStatusFilter);
      });
    });

    document.querySelectorAll('[data-filter-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter-status]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentStatusFilter = btn.dataset.filterStatus;
        renderQueryTable(currentDomainFilter, currentStatusFilter);
      });
    });

    // Select Query for Detail
    document.getElementById('queryTableBody').addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-select-query');
      if (btn) {
        selectActiveQuery(btn.dataset.qid);
      }
    });

    // Submit Query Clarification
    document.getElementById('btnSubmitQueryResolution').addEventListener('click', () => {
      const responseRemarks = document.getElementById('queryResponseText').value.trim();
      const qid = document.getElementById('activeQueryId').textContent;

      if (!responseRemarks) {
        showToast('Please enter response remarks and attach resolution file', 'danger');
        return;
      }

      const q = state.queries.find(item => item.id === qid);
      if (q) {
        q.status = 'In Review';
        renderQueryTable(currentDomainFilter, currentStatusFilter);
        selectActiveQuery(qid);
        showToast(`Query ${qid} updated to 'In Review'. Automated notification dispatched to PAC coordinator.`, 'success');
      }
    });

    // 14. Document Waiver Dialog with 50-Char Validation
    const waiverModal = document.getElementById('waiverModal');
    const waiverJustification = document.getElementById('waiverJustificationText');
    const waiverCharCount = document.getElementById('waiverCharCount');
    const waiverError = document.getElementById('waiverError');

    document.getElementById('btnOpenWaiverDialog').addEventListener('click', () => {
      waiverModal.style.display = 'flex';
      waiverJustification.value = '';
      waiverCharCount.textContent = '0';
      waiverError.style.display = 'none';
    });

    waiverJustification.addEventListener('input', () => {
      waiverCharCount.textContent = waiverJustification.value.length;
      if (waiverJustification.value.length >= 50) {
        waiverError.style.display = 'none';
      }
    });

    document.getElementById('btnCloseWaiverModal').onclick = () => { waiverModal.style.display = 'none'; };
    document.getElementById('btnCancelWaiver').onclick = () => { waiverModal.style.display = 'none'; };

    document.getElementById('waiverForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (waiverJustification.value.trim().length < 50) {
        waiverError.style.display = 'block';
        return;
      }
      waiverModal.style.display = 'none';
      const qid = document.getElementById('activeQueryId').textContent;
      const q = state.queries.find(item => item.id === qid);
      if (q) {
        q.status = 'Waived';
        renderQueryTable(currentDomainFilter, currentStatusFilter);
        selectActiveQuery(qid);
      }
      showToast('Formal waiver request submitted with justification. Pending Legal Head review.', 'success');
    });

    // 15. Bulk Lead Modal & Parser Simulation
    const bulkModal = document.getElementById('bulkLeadModal');
    document.getElementById('btnOpenBulkLeadModal').onclick = () => { bulkModal.style.display = 'flex'; };
    document.getElementById('btnCloseBulkLead').onclick = () => { bulkModal.style.display = 'none'; };

    document.getElementById('btnSimulateBatchFile').onclick = () => {
      document.getElementById('leadSummaryCard').style.display = 'block';
      showToast('File leads_q3_batch.xlsx parsed: 120 valid, 3 invalid records found.', 'warning');
    };

    document.getElementById('btnDownloadErrorReport').onclick = () => {
      showToast('Downloading discrepancy error report for 3 missing BSA codes (.csv)', 'neutral');
    };

    document.getElementById('btnImportValidLeads').onclick = () => {
      bulkModal.style.display = 'none';
      showToast('Successfully imported 120 customer leads into HDFC Retail Lending queue!', 'success');
    };
  });
})();