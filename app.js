(function () {
  const { DEFAULT_AVATAR, ADMIN_CREDENTIALS, loadStore, saveStore } = window.SEMS_DATA;

  let store = loadStore();
  let currentRole = "student";
  let sessionUser = null;
  let uploadedPhotoDataUrl = "";

  // ============================================================
  // DOM refs
  // ============================================================
  const loginView      = document.getElementById("login-view");
  const portalView     = document.getElementById("portal-view");
  const loginForm      = document.getElementById("login-form");
  const loginUsername  = document.getElementById("login-username");
  const loginPassword  = document.getElementById("login-password");
  const lpUsernameLabel= document.getElementById("lp-username-label");
  const loginError     = document.getElementById("login-error-msg");
  const tabStudent     = document.getElementById("tab-student");
  const tabStaff       = document.getElementById("tab-staff");
  const togglePass     = document.getElementById("toggle-login-pass");

  const sidebarToggle       = document.getElementById("sidebar-toggle");
  const studentSidebarMenu  = document.getElementById("student-sidebar-menu");
  const adminSidebarMenu    = document.getElementById("admin-sidebar-menu");
  const headerUserImg       = document.getElementById("header-user-img");
  const headerUserName      = document.getElementById("header-user-name");
  const sidebarUserImg      = document.getElementById("sidebar-user-img");
  const sidebarUserName     = document.getElementById("sidebar-user-name");
  const sidebarUserRole     = document.getElementById("sidebar-user-role");

  // Pages
  const pages = {
    "student-dashboard":          document.getElementById("student-dashboard-page"),
    "student-circular":           document.getElementById("student-circular-page"),
    "student-timetable":          document.getElementById("student-timetable-page"),
    "student-attendance":         document.getElementById("student-attendance-page"),
    "student-hallticket-regular": document.getElementById("student-hallticket-regular-page"),
    "student-closed":             document.getElementById("student-closed-page"),
    "student-feedback":           document.getElementById("student-feedback-page"),
    "student-changepass":         document.getElementById("student-changepass-page"),
    "admin-students":             document.getElementById("admin-students-page"),
    "admin-register":             document.getElementById("admin-register-page"),
    "admin-marks":                document.getElementById("admin-marks-page"),
    "admin-timetable":            document.getElementById("admin-timetable-page")
  };

  function hideAll() {
    Object.values(pages).forEach(el => el && el.classList.add("hidden"));
  }

  function show(key) {
    hideAll();
    if (pages[key]) pages[key].classList.remove("hidden");
  }

  // ============================================================
  // LOGIN
  // ============================================================
  function setRole(role) {
    currentRole = role;
    loginError.classList.add("hidden");
    tabStudent.classList.toggle("active", role === "student");
    tabStaff.classList.toggle("active", role === "staff");
    if (role === "staff") {
      lpUsernameLabel.textContent = "Admin ID";
      loginUsername.placeholder = "";
    } else {
      lpUsernameLabel.textContent = "Username";
      loginUsername.placeholder = "";
    }
  }

  tabStudent.addEventListener("click", () => setRole("student"));
  tabStaff.addEventListener("click",   () => setRole("staff"));

  togglePass.addEventListener("click", () => {
    const show = loginPassword.type === "password";
    loginPassword.type = show ? "text" : "password";
    togglePass.innerHTML = show ? '<i class="fa fa-eye-slash"></i>' : '<i class="fa fa-eye"></i>';
  });

  loginForm.addEventListener("submit", e => {
    e.preventDefault();
    const id   = loginUsername.value.trim();
    const pass = loginPassword.value;
    loginError.classList.add("hidden");

    if (currentRole === "staff") {
      if (id === ADMIN_CREDENTIALS.id && pass === ADMIN_CREDENTIALS.password) {
        sessionUser = { role: "admin" };
        enterPortal();
      } else {
        showLoginError("Invalid Staff / Admin ID or Password.");
      }
      return;
    }

    store = loadStore();
    const student = store.students.find(
      s => s.rollNo.toLowerCase() === id.toLowerCase() && s.password === pass
    );
    if (!student) {
      showLoginError("Invalid Roll Number or Password. Contact Admin if not registered.");
      return;
    }
    sessionUser = { role: "student", rollNo: student.rollNo };
    enterPortal();
  });

  function showLoginError(msg) {
    loginError.textContent = msg;
    loginError.classList.remove("hidden");
  }

  function logout() {
    sessionUser = null;
    document.body.classList.remove("sidebar-collapse");
    portalView.classList.add("hidden");
    loginView.classList.remove("hidden");
    loginForm.reset();
    loginError.classList.add("hidden");
    setRole("student");
  }

  document.getElementById("student-logout-btn").addEventListener("click", e => { e.preventDefault(); logout(); });
  document.getElementById("admin-logout-btn").addEventListener("click",   e => { e.preventDefault(); logout(); });

  // ============================================================
  // PORTAL ENTER
  // ============================================================
  sidebarToggle.addEventListener("click", () => document.body.classList.toggle("sidebar-collapse"));

  function enterPortal() {
    loginView.classList.add("hidden");
    portalView.classList.remove("hidden");
    document.body.classList.remove("sidebar-collapse");

    if (sessionUser.role === "admin") {
      studentSidebarMenu.classList.add("hidden");
      adminSidebarMenu.classList.remove("hidden");
      headerUserImg.src = sidebarUserImg.src = DEFAULT_AVATAR;
      headerUserName.textContent = sidebarUserName.textContent = ADMIN_CREDENTIALS.name;
      sidebarUserRole.textContent = "Administrator";
      showAdminPage("admin-students");
    } else {
      adminSidebarMenu.classList.add("hidden");
      studentSidebarMenu.classList.remove("hidden");
      const stu = getLoggedStudent();
      const ph  = stu.photo || DEFAULT_AVATAR;
      headerUserImg.src = sidebarUserImg.src = ph;
      headerUserName.textContent = sidebarUserName.textContent = stu.name;
      sidebarUserRole.textContent = "Student";
      showStudentPage("dashboard");
    }
  }

  function getLoggedStudent() {
    store = loadStore();
    return store.students.find(s => s.rollNo === sessionUser.rollNo);
  }

  // ============================================================
  // HALLTICKET SUB-MENU TOGGLE
  // ============================================================
  const hallticketToggle = document.getElementById("hallticket-toggle");
  const hallticketSub    = document.getElementById("hallticket-sub");
  const hallticketArrow  = document.getElementById("hallticket-arrow");
  hallticketToggle && hallticketToggle.addEventListener("click", e => {
    e.preventDefault();
    const hidden = hallticketSub.classList.toggle("hidden");
    hallticketArrow.classList.toggle("fa-angle-down", !hidden);
    hallticketArrow.classList.toggle("fa-angle-left", hidden);
  });

  // ============================================================
  // STUDENT NAVIGATION
  // ============================================================
  studentSidebarMenu.querySelectorAll("li[data-page]").forEach(item => {
    item.addEventListener("click", e => {
      e.preventDefault();
      const p = item.getAttribute("data-page");
      studentSidebarMenu.querySelectorAll("li").forEach(li => li.classList.remove("active"));
      item.classList.add("active");
      showStudentPage(p, item.innerText.trim());
    });
  });

  function showStudentPage(page, label) {
    hideAll();
    switch (page) {
      case "dashboard":
        document.body.classList.remove("sidebar-collapse");
        show("student-dashboard");
        break;
      case "circular":
        document.body.classList.remove("sidebar-collapse");
        show("student-circular");
        break;
      case "timetable":
        document.body.classList.add("sidebar-collapse");
        show("student-timetable");
        renderStudentTimetable();
        break;
      case "attendance-marks":
        document.body.classList.add("sidebar-collapse");
        show("student-attendance");
        renderStudentAttendancePage();
        break;
      case "hallticket-regular":
        document.body.classList.add("sidebar-collapse");
        show("student-hallticket-regular");
        break;
      case "hallticket-reappear":
        document.body.classList.add("sidebar-collapse");
        showClosedPage("Reappear Hallticket");
        break;
      case "hallticket-supplementary":
        document.body.classList.add("sidebar-collapse");
        showClosedPage("Supplementary Hallticket");
        break;
      case "reexam":
        document.body.classList.add("sidebar-collapse");
        showClosedPage("Re-Exam. Result");
        break;
      case "academic":
        document.body.classList.add("sidebar-collapse");
        showClosedPage("Academic Result");
        break;
      case "feedback":
        document.body.classList.remove("sidebar-collapse");
        show("student-feedback");
        break;
      case "change-password":
        document.body.classList.remove("sidebar-collapse");
        show("student-changepass");
        break;
      default:
        document.body.classList.remove("sidebar-collapse");
        show("student-dashboard");
    }
  }

  function showClosedPage(title) {
    show("student-closed");
    document.getElementById("closed-page-title").textContent = title;
    document.getElementById("closed-page-crumb").textContent = title;
  }

  // Dashboard "Proceed to Enrollment"
  document.getElementById("btn-proceed-enrollment").addEventListener("click", () => {
    if (!document.getElementById("agree-checkbox").checked) {
      alert("Please check 'I Agree' before proceeding.");
      return;
    }
    studentSidebarMenu.querySelectorAll("li").forEach(li => li.classList.remove("active"));
    const ttItem = studentSidebarMenu.querySelector('[data-page="timetable"]');
    if (ttItem) ttItem.classList.add("active");
    showStudentPage("timetable");
  });

  // ============================================================
  // STUDENT: TIMETABLE PAGE (Course Registration Form style)
  // ============================================================
  function renderStudentTimetable() {
    const stu = getLoggedStudent();
    if (!stu) return;
    const container = document.getElementById("timetable-content");

    // Find latest session that has timetable data
    const ttKeys = Object.keys(stu.timetable || {});
    if (ttKeys.length === 0) {
      container.innerHTML = '<p class="text-muted">No timetable has been set by Admin yet.</p>';
      return;
    }
    const sessKey = ttKeys[ttKeys.length - 1];
    const sessData = stu.sessions[sessKey] || {};
    const courses  = stu.timetable[sessKey] || [];
    const totalCredit = courses.reduce((acc, c) => acc + (parseInt(c.credit) || 0), 0);
    const semNum = sessData.semester || stu.semester;

    container.innerHTML = `
      <div class="tt-form-wrap">
        <div class="tt-header">
          <div class="tt-header-left">
            <div class="tt-univ-logo"><i class="fa fa-university fa-3x" style="color:#555;"></i></div>
            <div class="tt-univ-info">
              <h3>Anna University, Chennai - 600 025</h3>
              <p>Additional Controller of Examinations</p>
              <p>University Departments</p>
            </div>
          </div>
          <div class="tt-header-right">
            <div class="tt-acoe-logo"><i class="fa fa-shield fa-3x" style="color:#555;"></i></div>
          </div>
        </div>
        <hr class="tt-divider"/>

        <h4 class="tt-form-title">Choice Based Credit System - Course Registration Form</h4>
        <div class="tt-student-details">
          <div class="tt-detail-row"><span class="tt-detail-num">1.</span><span class="tt-detail-label">Name</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(stu.name)}</span></div>
          <div class="tt-detail-row"><span class="tt-detail-num">2.</span><span class="tt-detail-label">Roll Number</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(stu.rollNo)}</span></div>
          <div class="tt-detail-row"><span class="tt-detail-num">3.</span><span class="tt-detail-label">Branch</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(stu.branch)}</span></div>
          <div class="tt-detail-row"><span class="tt-detail-num">4.</span><span class="tt-detail-label">Semester</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(semNum)}</span></div>
        </div>

        <div class="table-responsive tt-table-wrap">
          <table class="tt-course-table">
            <thead><tr>
              <th>S.No</th>
              <th>Subject Code</th>
              <th>Subject Name</th>
              <th>Type</th>
              <th>Staff Name</th>
              <th>Slot</th>
              <th>Credit</th>
            </tr></thead>
            <tbody>
              ${courses.map((c, i) => `
                <tr>
                  <td class="cell-center">${i + 1}</td>
                  <td class="cell-center">${escHtml(c.code)}</td>
                  <td>${escHtml(c.name)}</td>
                  <td>${escHtml(c.type)}</td>
                  <td>${escHtml(c.staff)}</td>
                  <td class="cell-center">${escHtml(c.slot)}</td>
                  <td class="cell-center">${escHtml(c.credit)}</td>
                </tr>
              `).join("")}
              <tr class="tt-total-row">
                <td colspan="6" style="text-align:right; font-weight:700; padding-right:12px;">Total Credit</td>
                <td class="cell-center" style="font-weight:700;">${totalCredit}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="tt-sign-row">
          <div class="tt-sign-left"></div>
          <div class="tt-sign-right">Signature of Student</div>
        </div>

        <h4 class="tt-form-title" style="margin-top:28px;">Choice Based Credit System - Slot Time Table</h4>
        <div class="tt-sign-row" style="margin-bottom:12px;">
          <div class="tt-sign-left">Office Seal with Date</div>
          <div class="tt-sign-right">Signature of Faculty Advisor with Name</div>
        </div>
        <div class="tt-student-details">
          <div class="tt-detail-row"><span class="tt-detail-num">1.</span><span class="tt-detail-label">Name</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(stu.name)}</span></div>
          <div class="tt-detail-row"><span class="tt-detail-num">2.</span><span class="tt-detail-label">Roll Number</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(stu.rollNo)}</span></div>
          <div class="tt-detail-row"><span class="tt-detail-num">3.</span><span class="tt-detail-label">Branch</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(stu.branch)}</span></div>
          <div class="tt-detail-row"><span class="tt-detail-num">4.</span><span class="tt-detail-label">Semester</span><span class="tt-detail-sep">:</span><span class="tt-detail-val">${escHtml(semNum)}</span></div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // STUDENT: ATTENDANCE & MARKS
  // ============================================================
  const studentSessionSelect = document.getElementById("student-session-select");
  studentSessionSelect.addEventListener("change", renderStudentMarksTable);

  document.querySelectorAll(".nav-tabs-custom li").forEach(tab => {
    tab.addEventListener("click", e => {
      e.preventDefault();
      const target = tab.getAttribute("data-tab");
      document.querySelectorAll(".nav-tabs-custom li").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById("tab-content-marks").classList.toggle("hidden", target !== "marks");
      document.getElementById("tab-content-profile").classList.toggle("hidden", target !== "profile");
    });
  });

  function renderStudentAttendancePage() {
    const stu = getLoggedStudent();
    if (!stu) return;

    studentSessionSelect.innerHTML = "";
    Object.keys(stu.sessions || {}).forEach(k => {
      const o = document.createElement("option");
      o.value = k; o.textContent = k;
      studentSessionSelect.appendChild(o);
    });
    if (studentSessionSelect.options.length) {
      studentSessionSelect.value = studentSessionSelect.options[0].value;
    }

    document.getElementById("stu-info-roll").value      = stu.rollNo;
    document.getElementById("stu-info-name").value      = stu.name;
    document.getElementById("stu-info-branch").value    = stu.branch;
    document.getElementById("stu-info-regulation").value = stu.regulation;
    document.getElementById("stu-info-campus").value    = stu.campus;

    document.getElementById("profile-tab-photo").src    = stu.photo || DEFAULT_AVATAR;
    document.getElementById("prof-roll").textContent    = stu.rollNo;
    document.getElementById("prof-name").textContent    = stu.name;
    document.getElementById("prof-email").textContent   = stu.email;
    document.getElementById("prof-semester").textContent= stu.semester;
    document.getElementById("prof-regulation").textContent = stu.regulation;
    document.getElementById("prof-branch").textContent  = stu.branch;
    document.getElementById("prof-campus").textContent  = stu.campus;

    // reset to Marks tab
    document.querySelectorAll(".nav-tabs-custom li").forEach(t => t.classList.remove("active"));
    document.querySelector(".nav-tabs-custom li").classList.add("active");
    document.getElementById("tab-content-marks").classList.remove("hidden");
    document.getElementById("tab-content-profile").classList.add("hidden");

    renderStudentMarksTable();
  }

  function renderStudentMarksTable() {
    const stu     = getLoggedStudent();
    const sessKey = studentSessionSelect.value;
    const sessData = (stu.sessions && stu.sessions[sessKey]) || { semester: stu.semester, courses: [] };
    document.getElementById("stu-info-semester").value = sessData.semester || stu.semester;

    const tbody = document.getElementById("student-marks-tbody");
    tbody.innerHTML = "";
    if (!sessData.courses || sessData.courses.length === 0) {
      tbody.innerHTML = '<tr><td colspan="12" class="cell-center">No courses recorded for this session yet.</td></tr>';
      return;
    }
    sessData.courses.forEach((c, idx) => {
      const tr = document.createElement("tr");
      const a1e = !c.att1 ? "cell-att-empty" : "";
      const a2e = !c.att2 ? "cell-att-empty" : "";
      const a3e = !c.att3 ? "cell-att-empty" : "";
      const gc  = gradeClass(c.status);
      tr.innerHTML = `
        <td class="cell-center">${idx+1}</td>
        <td class="cell-center">${escHtml(c.code)}</td>
        <td class="cell-left">${escHtml(c.name)}</td>
        <td class="cell-center ${a1e}">${escHtml(c.att1||"")}</td>
        <td class="cell-center ${a2e}">${escHtml(c.att2||"")}</td>
        <td class="cell-center ${a3e}">${escHtml(c.att3||"")}</td>
        <td class="cell-center">${escHtml(c.attPct||"-")}</td>
        <td class="cell-center">${escHtml(c.assess1||"-")}</td>
        <td class="cell-center">${escHtml(c.assess2||"-")}</td>
        <td class="cell-center">${escHtml(c.assess3||"-")}</td>
        <td class="cell-center">${escHtml(c.iAssess||"-")}</td>
        <td class="cell-grade ${gc}">${escHtml(c.grade||"")}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function gradeClass(status) {
    if (status === "published")     return "grade-published";
    if (status === "break")         return "grade-break";
    if (status === "withheld")      return "grade-withheld";
    return "grade-not-published";
  }

  // Change Password
  document.getElementById("change-pass-form").addEventListener("submit", e => {
    e.preventDefault();
    const fb  = document.getElementById("cp-feedback");
    const cur = document.getElementById("cp-current").value;
    const nw  = document.getElementById("cp-new").value;
    const con = document.getElementById("cp-confirm").value;
    store = loadStore();
    const stu = store.students.find(s => s.rollNo === sessionUser.rollNo);
    if (!stu || stu.password !== cur) {
      fb.className = "alert-error"; fb.textContent = "Current password is incorrect."; fb.classList.remove("hidden"); return;
    }
    if (nw !== con) {
      fb.className = "alert-error"; fb.textContent = "New passwords do not match."; fb.classList.remove("hidden"); return;
    }
    stu.password = nw;
    saveStore(store);
    fb.className = "alert-success"; fb.textContent = "Password updated successfully!"; fb.classList.remove("hidden");
    e.target.reset();
  });

  // ============================================================
  // ADMIN NAVIGATION
  // ============================================================
  adminSidebarMenu.querySelectorAll("li[data-admin-page]").forEach(item => {
    item.addEventListener("click", e => {
      e.preventDefault();
      showAdminPage(item.getAttribute("data-admin-page"));
    });
  });

  document.getElementById("btn-go-register").addEventListener("click", () => showAdminPage("admin-register"));

  function showAdminPage(page) {
    hideAll();
    adminSidebarMenu.querySelectorAll("li").forEach(li =>
      li.classList.toggle("active", li.getAttribute("data-admin-page") === page)
    );
    switch (page) {
      case "admin-students":
        show("admin-students"); renderAdminStudentsTable(); break;
      case "admin-register":
        show("admin-register"); break;
      case "admin-marks":
        show("admin-marks"); populateAdminMarksSelectors(); break;
      case "admin-timetable":
        show("admin-timetable"); populateTimetableSelectors(); break;
    }
  }

  // Admin Registered Students
  function renderAdminStudentsTable() {
    store = loadStore();
    const tbody = document.getElementById("admin-students-tbody");
    tbody.innerHTML = "";
    store.students.forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="cell-center"><img src="${s.photo||DEFAULT_AVATAR}" alt="" class="admin-thumb"/></td>
        <td class="cell-center"><strong>${escHtml(s.rollNo)}</strong></td>
        <td class="cell-left">${escHtml(s.name)}</td>
        <td class="cell-left">${escHtml(s.email)}</td>
        <td class="cell-center"><span class="pass-pill">${escHtml(s.password)}</span></td>
        <td class="cell-center">${escHtml(s.semester)}</td>
        <td class="cell-center">${escHtml(s.regulation)}</td>
        <td class="cell-center">
          <button type="button" class="btn-sm btn-primary-sm btn-edit-marks" data-roll="${escHtml(s.rollNo)}">Marks</button>
          <button type="button" class="btn-sm btn-info-sm btn-edit-tt" data-roll="${escHtml(s.rollNo)}">Timetable</button>
          <button type="button" class="btn-sm btn-danger-sm btn-del-stu" data-roll="${escHtml(s.rollNo)}">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit-marks").forEach(btn => btn.addEventListener("click", () => {
      showAdminPage("admin-marks");
      document.getElementById("admin-select-student").value = btn.getAttribute("data-roll");
      onAdminStudentChange();
    }));
    tbody.querySelectorAll(".btn-edit-tt").forEach(btn => btn.addEventListener("click", () => {
      showAdminPage("admin-timetable");
      document.getElementById("tt-select-student").value = btn.getAttribute("data-roll");
      onTtStudentChange();
    }));
    tbody.querySelectorAll(".btn-del-stu").forEach(btn => btn.addEventListener("click", () => {
      const roll = btn.getAttribute("data-roll");
      if (confirm(`Delete student ${roll}?`)) {
        store = loadStore();
        store.students = store.students.filter(s => s.rollNo !== roll);
        saveStore(store);
        renderAdminStudentsTable();
      }
    }));
  }

  // Admin Register
  document.getElementById("reg-photo").addEventListener("change", function() {
    const f = this.files && this.files[0];
    const prev = document.getElementById("reg-photo-preview");
    if (!f) { uploadedPhotoDataUrl = ""; prev.classList.add("hidden"); return; }
    const r = new FileReader();
    r.onload = ev => {
      uploadedPhotoDataUrl = ev.target.result;
      prev.src = uploadedPhotoDataUrl;
      prev.classList.remove("hidden");
    };
    r.readAsDataURL(f);
  });

  document.getElementById("admin-register-form").addEventListener("submit", e => {
    e.preventDefault();
    store = loadStore();
    const rollNo     = document.getElementById("reg-rollno").value.trim();
    const name       = document.getElementById("reg-name").value.trim().toUpperCase();
    const email      = document.getElementById("reg-email").value.trim();
    const password   = document.getElementById("reg-password").value;
    const semester   = document.getElementById("reg-semester").value;
    const regulation = document.getElementById("reg-regulation").value;
    const branch     = (document.getElementById("reg-branch").value.trim() || "B.E COMPUTER SCIENCE AND ENGINEERING").toUpperCase();
    const campus     = (document.getElementById("reg-campus").value.trim() || "COLLEGE OF ENGINEERING GUINDY").toUpperCase();
    const fb         = document.getElementById("admin-reg-feedback");

    if (store.students.some(s => s.rollNo.toLowerCase() === rollNo.toLowerCase())) {
      fb.className = "alert-error"; fb.textContent = `Roll Number ${rollNo} is already registered.`; fb.classList.remove("hidden"); return;
    }
    store.students.push({ rollNo, name, email, password, semester, regulation, branch, campus,
      photo: uploadedPhotoDataUrl || DEFAULT_AVATAR,
      sessions: {}, timetable: {} });
    saveStore(store);
    fb.className = "alert-success"; fb.textContent = `Student ${name} (${rollNo}) registered successfully!`; fb.classList.remove("hidden");
    e.target.reset(); uploadedPhotoDataUrl = "";
    document.getElementById("reg-photo-preview").classList.add("hidden");
  });

  // ============================================================
  // ADMIN: MARKS EDITOR
  // ============================================================
  const adminSelectStudent = document.getElementById("admin-select-student");
  const adminSelectSession = document.getElementById("admin-select-session");
  const adminMarksTbody    = document.getElementById("admin-marks-tbody");
  const adminMarksFeedback = document.getElementById("admin-marks-feedback");

  function populateAdminMarksSelectors() {
    store = loadStore();
    const prev = adminSelectStudent.value;
    adminSelectStudent.innerHTML = "";
    store.students.forEach(s => {
      const o = document.createElement("option");
      o.value = s.rollNo; o.textContent = `${s.rollNo} - ${s.name}`;
      adminSelectStudent.appendChild(o);
    });
    if (prev && store.students.some(s => s.rollNo === prev)) adminSelectStudent.value = prev;
    onAdminStudentChange();
  }

  function onAdminStudentChange() {
    store = loadStore();
    const stu = store.students.find(s => s.rollNo === adminSelectStudent.value);
    adminSelectSession.innerHTML = "";
    if (!stu) { adminMarksTbody.innerHTML = ""; return; }
    Object.keys(stu.sessions || {}).forEach(k => {
      const o = document.createElement("option");
      o.value = k; o.textContent = `${k}  (Sem ${stu.sessions[k].semester || stu.semester})`;
      adminSelectSession.appendChild(o);
    });
    if (adminSelectSession.options.length === 0) {
      adminMarksTbody.innerHTML = '<tr><td colspan="14" class="cell-center" style="color:#888;">No sessions yet. Click "Add New Session" to create one.</td></tr>';
    } else {
      renderAdminMarksEditor();
    }
  }

  adminSelectStudent.addEventListener("change", onAdminStudentChange);
  adminSelectSession.addEventListener("change", renderAdminMarksEditor);

  function renderAdminMarksEditor() {
    store = loadStore();
    adminMarksFeedback.classList.add("hidden");
    const stu    = store.students.find(s => s.rollNo === adminSelectStudent.value);
    const sessKey = adminSelectSession.value;
    if (!stu || !sessKey) { adminMarksTbody.innerHTML = ""; return; }
    const courses = (stu.sessions[sessKey] && stu.sessions[sessKey].courses) || [];
    adminMarksTbody.innerHTML = "";
    courses.forEach((c, i) => adminMarksTbody.appendChild(createMarksRow(i + 1, c)));
  }

  function createMarksRow(sno, c) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="cell-center">${sno}</td>
      <td><input type="text" class="ed-code" value="${escAttr(c.code)}"/></td>
      <td><input type="text" class="ed-name wide-input" value="${escAttr(c.name)}"/></td>
      <td><input type="text" class="ed-att1" value="${escAttr(c.att1)}"/></td>
      <td><input type="text" class="ed-att2" value="${escAttr(c.att2)}"/></td>
      <td><input type="text" class="ed-att3" value="${escAttr(c.att3)}"/></td>
      <td><input type="text" class="ed-attpct" value="${escAttr(c.attPct)}"/></td>
      <td><input type="text" class="ed-ass1" value="${escAttr(c.assess1)}"/></td>
      <td><input type="text" class="ed-ass2" value="${escAttr(c.assess2)}"/></td>
      <td><input type="text" class="ed-ass3" value="${escAttr(c.assess3)}"/></td>
      <td><input type="text" class="ed-iass" value="${escAttr(c.iAssess)}"/></td>
      <td><select class="ed-grade">
        ${["","O/S","A+","A","B+","B","C","RA/U","SA","-"].map(g =>
          `<option value="${g}" ${c.grade===g?"selected":""}>${g||(g===""?"(Empty)":g)}</option>`).join("")}
      </select></td>
      <td><select class="ed-status">
        <option value="not_published" ${c.status==="not_published"?"selected":""}>Not Published</option>
        <option value="published" ${c.status==="published"?"selected":""}>Published</option>
        <option value="break" ${c.status==="break"?"selected":""}>Break of Studies</option>
        <option value="withheld" ${c.status==="withheld"?"selected":""}>Withheld</option>
      </select></td>
      <td class="cell-center"><button type="button" class="btn-sm btn-danger-sm btn-del-course">&times;</button></td>
    `;
    tr.querySelector(".btn-del-course").addEventListener("click", () => { tr.remove(); renumberRows(adminMarksTbody); });
    return tr;
  }

  document.getElementById("btn-admin-add-course").addEventListener("click", () => {
    const count = adminMarksTbody.querySelectorAll("tr").length + 1;
    adminMarksTbody.appendChild(createMarksRow(count,
      { code:"", name:"", att1:"", att2:"", att3:"", attPct:"-", assess1:"-", assess2:"-", assess3:"-", iAssess:"-", grade:"", status:"not_published" }
    ));
  });

  document.getElementById("btn-admin-save-marks").addEventListener("click", () => {
    store = loadStore();
    const stu    = store.students.find(s => s.rollNo === adminSelectStudent.value);
    const sessKey = adminSelectSession.value;
    if (!stu || !sessKey) return;
    stu.sessions[sessKey].courses = Array.from(adminMarksTbody.querySelectorAll("tr")).map(row => ({
      code:    row.querySelector(".ed-code").value.trim(),
      name:    row.querySelector(".ed-name").value.trim(),
      att1:    row.querySelector(".ed-att1").value.trim(),
      att2:    row.querySelector(".ed-att2").value.trim(),
      att3:    row.querySelector(".ed-att3").value.trim(),
      attPct:  row.querySelector(".ed-attpct").value.trim(),
      assess1: row.querySelector(".ed-ass1").value.trim(),
      assess2: row.querySelector(".ed-ass2").value.trim(),
      assess3: row.querySelector(".ed-ass3").value.trim(),
      iAssess: row.querySelector(".ed-iass").value.trim(),
      grade:   row.querySelector(".ed-grade").value,
      status:  row.querySelector(".ed-status").value
    }));
    saveStore(store);
    adminMarksFeedback.className = "alert-success";
    adminMarksFeedback.textContent = `Saved ${stu.sessions[sessKey].courses.length} course(s) for ${stu.rollNo} (${sessKey}).`;
    adminMarksFeedback.classList.remove("hidden");
  });

  // Add New Session
  const btnShowSession   = document.getElementById("btn-show-add-session");
  const addSessionForm   = document.getElementById("add-session-form");
  const btnCreateSession = document.getElementById("btn-create-session");
  const btnCancelSession = document.getElementById("btn-cancel-session");

  btnShowSession.addEventListener("click", () => {
    addSessionForm.style.display = "flex";
    addSessionForm.classList.remove("hidden");
  });
  btnCancelSession.addEventListener("click", () => {
    addSessionForm.style.display = "none";
    document.getElementById("new-session-name").value = "";
  });
  btnCreateSession.addEventListener("click", () => {
    const name = document.getElementById("new-session-name").value.trim();
    const sem  = document.getElementById("new-session-sem").value;
    if (!name) { alert("Please enter a session name, e.g. Jan 2027 - Apr 2027"); return; }
    store = loadStore();
    const stu = store.students.find(s => s.rollNo === adminSelectStudent.value);
    if (!stu) return;
    if (stu.sessions[name]) { alert("Session already exists!"); return; }
    stu.sessions[name] = { semester: sem, courses: [] };
    saveStore(store);
    addSessionForm.style.display = "none";
    document.getElementById("new-session-name").value = "";
    adminMarksFeedback.className = "alert-success";
    adminMarksFeedback.textContent = `Session "${name}" created for ${stu.rollNo}. Add courses below.`;
    adminMarksFeedback.classList.remove("hidden");
    populateAdminMarksSelectors();
    adminSelectSession.value = name;
    renderAdminMarksEditor();
  });

  // ============================================================
  // ADMIN: TIMETABLE MANAGER
  // ============================================================
  const ttSelectStudent = document.getElementById("tt-select-student");
  const ttSelectSession = document.getElementById("tt-select-session");
  const ttCoursesTbody  = document.getElementById("tt-courses-tbody");
  const ttFeedback      = document.getElementById("tt-feedback");

  function populateTimetableSelectors() {
    store = loadStore();
    const prev = ttSelectStudent.value;
    ttSelectStudent.innerHTML = "";
    store.students.forEach(s => {
      const o = document.createElement("option");
      o.value = s.rollNo; o.textContent = `${s.rollNo} - ${s.name}`;
      ttSelectStudent.appendChild(o);
    });
    if (prev && store.students.some(s => s.rollNo === prev)) ttSelectStudent.value = prev;
    onTtStudentChange();
  }

  function onTtStudentChange() {
    store = loadStore();
    const stu = store.students.find(s => s.rollNo === ttSelectStudent.value);
    ttSelectSession.innerHTML = "";
    if (!stu) { ttCoursesTbody.innerHTML = ""; return; }
    // Populate from sessions (all sessions available)
    Object.keys(stu.sessions || {}).forEach(k => {
      const o = document.createElement("option");
      o.value = k; o.textContent = k;
      ttSelectSession.appendChild(o);
    });
    renderTimetableEditor();
  }

  ttSelectStudent.addEventListener("change", onTtStudentChange);
  ttSelectSession.addEventListener("change", renderTimetableEditor);

  function renderTimetableEditor() {
    store = loadStore();
    ttFeedback.classList.add("hidden");
    const stu     = store.students.find(s => s.rollNo === ttSelectStudent.value);
    const sessKey = ttSelectSession.value;
    if (!stu || !sessKey) { ttCoursesTbody.innerHTML = ""; return; }
    const courses = (stu.timetable && stu.timetable[sessKey]) || [];
    ttCoursesTbody.innerHTML = "";
    courses.forEach((c, i) => ttCoursesTbody.appendChild(createTtRow(i + 1, c)));
  }

  function createTtRow(sno, c) {
    const types = ["THEORY","TLAB","UNIVERSITY COURSE","SKILL DEVELOPMENT COURSE","STANDARDS COURSE","AUDIT COURSE","PRACTICAL","ELECTIVE"];
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="cell-center">${sno}</td>
      <td><input type="text" class="tt-code" value="${escAttr(c.code)}" /></td>
      <td><input type="text" class="tt-name wide-input" value="${escAttr(c.name)}" /></td>
      <td><select class="tt-type">
        ${types.map(t => `<option value="${t}" ${c.type===t?"selected":""}>${t}</option>`).join("")}
      </select></td>
      <td><input type="text" class="tt-staff" value="${escAttr(c.staff)}" /></td>
      <td><input type="text" class="tt-slot" value="${escAttr(c.slot)}" style="width:50px;" /></td>
      <td><input type="number" class="tt-credit" value="${escAttr(c.credit)}" style="width:60px;" min="0" /></td>
      <td class="cell-center"><button type="button" class="btn-sm btn-danger-sm btn-del-tt-course">&times;</button></td>
    `;
    tr.querySelector(".btn-del-tt-course").addEventListener("click", () => { tr.remove(); renumberRows(ttCoursesTbody); });
    return tr;
  }

  document.getElementById("btn-add-tt-course").addEventListener("click", () => {
    const count = ttCoursesTbody.querySelectorAll("tr").length + 1;
    ttCoursesTbody.appendChild(createTtRow(count, { code:"", name:"", type:"THEORY", staff:"", slot:"1", credit:"3" }));
  });

  document.getElementById("btn-save-timetable").addEventListener("click", () => {
    store = loadStore();
    const stu     = store.students.find(s => s.rollNo === ttSelectStudent.value);
    const sessKey = ttSelectSession.value;
    if (!stu || !sessKey) return;
    if (!stu.timetable) stu.timetable = {};
    stu.timetable[sessKey] = Array.from(ttCoursesTbody.querySelectorAll("tr")).map(row => ({
      code:   row.querySelector(".tt-code").value.trim(),
      name:   row.querySelector(".tt-name").value.trim(),
      type:   row.querySelector(".tt-type").value,
      staff:  row.querySelector(".tt-staff").value.trim(),
      slot:   row.querySelector(".tt-slot").value.trim(),
      credit: row.querySelector(".tt-credit").value.trim()
    }));
    saveStore(store);
    ttFeedback.className = "alert-success";
    ttFeedback.textContent = `Timetable saved for ${stu.rollNo} (${sessKey}).`;
    ttFeedback.classList.remove("hidden");
  });

  // ============================================================
  // HELPERS
  // ============================================================
  function renumberRows(tbody) {
    Array.from(tbody.querySelectorAll("tr")).forEach((r, i) => {
      r.firstElementChild.textContent = i + 1;
    });
  }

  function escHtml(s) {
    return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function escAttr(s) { return escHtml(s||""); }

})();
