const app = {
    user: null,
    lang: 'en',
    currentChatPartner: null,
    currentPatient: null, // Only used by doctor

    translations: {
        en: {
            // Auth & Base
            lang_name: "عربي", login_title: "Welcome Back", national_id: "National ID",
            password: "Password", login_btn: "Login", no_account: "Don't have an account?",
            register_link: "Register here", register_title: "Create Account", role: "Role",
            role_patient: "Patient", role_doctor: "Doctor", full_name: "Full Name",
            phone: "Phone Number", email: "Email", register_btn: "Register",
            has_account: "Already have an account?", login_link: "Login here",

            // Navigation
            nav_dashboard: "Dashboard", my_profile: "My Profile", nav_messages: "Messages",
            nav_patients: "Patients", search_btn: "Search", search_patient_placeholder: "Enter Patient National ID...",
            select_doc_msg: "Select a doctor to message...",

            // Profile
            personal_info: "Personal Information", edit: "Edit", save: "Save", cancel: "Cancel",
            my_prescriptions: "My Prescriptions", doctor_welcome: "Welcome, Doctor",
            doctor_instruct: "Use the search bar above to find a patient by their National ID.",

            // Medical
            prescribe_new: "Write Prescription", medications: "Medications", notes: "Doctor's Notes",
            send_prescription: "Send Prescription", no_prescriptions: "No prescriptions found.",
            prescribed_by: "Prescribed by Dr. ", patient_workspace: "Patient Workspace",

            // Messaging
            chat_title: "Messages", type_message: "Type a message...", send_msg: "Send",
            no_messages: "No messages yet. Say hello!", select_chat_partner: "Select a patient to start chatting",
            back_to_search: "Back to Search"
        },
        ar: {
            lang_name: "English", login_title: "مرحباً بعودتك", national_id: "الرقم القومي",
            password: "كلمة المرور", login_btn: "تسجيل الدخول", no_account: "ليس لديك حساب؟",
            register_link: "سجل هنا", register_title: "إنشاء حساب", role: "الدور",
            role_patient: "مريض", role_doctor: "طبيب", full_name: "الاسم الكامل",
            phone: "رقم الهاتف", email: "البريد الإلكتروني", register_btn: "تسجيل",
            has_account: "لديك حساب بالفعل؟", login_link: "سجل الدخول هنا",
            
            nav_dashboard: "لوحة التحكم", my_profile: "ملفي الشخصي", nav_messages: "الرسائل",
            nav_patients: "المرضى", search_btn: "بحث", search_patient_placeholder: "أدخل الرقم القومي للمريض...",
            select_doc_msg: "اختر طبيباً للمراسلة...",

            personal_info: "المعلومات الشخصية", edit: "تعديل", save: "حفظ", cancel: "إلغاء",
            my_prescriptions: "الروشتات الطبية", doctor_welcome: "مرحباً بك، دكتور",
            doctor_instruct: "استخدم شريط البحث أعلاه للعثور على مريض باستخدام الرقم القومي.",

            prescribe_new: "كتابة روشتة جديدة", medications: "الأدوية", notes: "ملاحظات الطبيب",
            send_prescription: "إرسال الروشتة", no_prescriptions: "لا توجد روشتات.",
            prescribed_by: "وصفها د. ", patient_workspace: "ملف المريض الحالى",

            chat_title: "الرسائل", type_message: "اكتب رسالة...", send_msg: "إرسال",
            no_messages: "لا توجد رسائل. ابدأ المحادثة!", select_chat_partner: "اختر مريضاً لبدء المحادثة",
            back_to_search: "العودة للبحث"
        }
    },

    db: {
        init() {
            if (!localStorage.getItem('mr_users')) localStorage.setItem('mr_users', JSON.stringify([]));
            if (!localStorage.getItem('mr_prescriptions')) localStorage.setItem('mr_prescriptions', JSON.stringify([]));
            if (!localStorage.getItem('mr_messages')) localStorage.setItem('mr_messages', JSON.stringify([]));
        },
        getUsers() { return JSON.parse(localStorage.getItem('mr_users')); },
        getDoctors() { return this.getUsers().filter(u => u.role === 'doctor'); },
        saveUser(user) {
            const users = this.getUsers();
            const idx = users.findIndex(u => u.id === user.id);
            if (idx >= 0) users[idx] = user; else users.push(user);
            localStorage.setItem('mr_users', JSON.stringify(users));
        },
        getUserById(id) { return this.getUsers().find(u => u.id === id); },

        // Prescriptions
        getPrescriptions() { return JSON.parse(localStorage.getItem('mr_prescriptions')); },
        getPrescriptionsForPatient(patId) { return this.getPrescriptions().filter(p => p.patientId === patId); },
        savePrescription(p) {
            const list = this.getPrescriptions();
            list.push({...p, id: Date.now().toString(), date: new Date().toISOString()});
            localStorage.setItem('mr_prescriptions', JSON.stringify(list));
        },

        // Messages
        getMessages() { return JSON.parse(localStorage.getItem('mr_messages')); },
        getThread(userA, userB) {
            return this.getMessages().filter(m => 
                (m.senderId === userA && m.receiverId === userB) ||
                (m.senderId === userB && m.receiverId === userA)
            ).sort((a,b) => new Date(a.date) - new Date(b.date));
        },
        saveMessage(senderId, receiverId, content) {
            const list = this.getMessages();
            list.push({ id: Date.now().toString(), senderId, receiverId, content, date: new Date().toISOString() });
            localStorage.setItem('mr_messages', JSON.stringify(list));
        }
    },

    auth: {
        init() {
            const sid = localStorage.getItem('mr_session');
            if (sid) {
                const u = app.db.getUserById(sid);
                if (u) {
                    app.user = u;
                    app.ui.showApp();
                    return;
                }
            }
            app.ui.showLogin();
        },
        register(e) {
            e.preventDefault();
            const u = {
                id: document.getElementById('regId').value,
                role: document.getElementById('regRole').value,
                name: document.getElementById('regName').value,
                phone: document.getElementById('regPhone').value,
                email: document.getElementById('regEmail').value,
                password: document.getElementById('regPassword').value
            };
            if (app.db.getUserById(u.id)) return app.ui.toast("ID already exists!", "error");
            app.db.saveUser(u);
            localStorage.setItem('mr_session', u.id);
            app.user = u;
            app.ui.toast("Welcome!", "success");
            app.ui.showApp();
        },
        login(e) {
            e.preventDefault();
            const id = document.getElementById('loginId').value;
            const pass = document.getElementById('loginPassword').value;
            const u = app.db.getUserById(id);
            if (u && u.password === pass) {
                localStorage.setItem('mr_session', id);
                app.user = u;
                app.ui.toast("Welcome back!", "success");
                app.ui.showApp();
            } else app.ui.toast("Invalid credentials", "error");
        },
        logout() {
            localStorage.removeItem('mr_session');
            app.user = null;
            app.ui.showLogin();
        }
    },

    ui: {
        toastTimeout: null,
        toast(msg, type="success") {
            const t = document.getElementById('toast');
            t.textContent = msg; t.className = `toast ${type}`;
            clearTimeout(this.toastTimeout);
            this.toastTimeout = setTimeout(() => t.className='toast hidden', 3000);
        },
        showLogin() {
            document.getElementById('appContainer').classList.add('hidden');
            document.getElementById('authContainer').classList.remove('hidden');
            document.getElementById('registerForm').classList.add('hidden');
            document.getElementById('loginForm').classList.remove('hidden');
        },
        showRegister() {
            document.getElementById('loginForm').classList.add('hidden');
            document.getElementById('registerForm').classList.remove('hidden');
        },
        showApp() {
            document.getElementById('authContainer').classList.add('hidden');
            document.getElementById('appContainer').classList.remove('hidden');
            
            document.getElementById('sidebarName').textContent = app.user.name;
            document.getElementById('sidebarRole').textContent = app.user.role;
            document.getElementById('sidebarAvatar').textContent = app.user.name.charAt(0).toUpperCase();

            // Setup Navigation based on role
            const nav = document.getElementById('navMenu');
            if (app.user.role === 'patient') {
                nav.innerHTML = `
                    <a href="#" class="nav-item active" onclick="app.ui.renderPatientDashboard(); return false;">
                        <i class="fa-solid fa-user"></i> <span data-i18n="my_profile">My Profile</span>
                    </a>
                `;
                document.getElementById('doctorSearch').classList.add('hidden');
                document.getElementById('patientDoctorSelect').classList.remove('hidden');
                app.patient.initDoctorDropdown();
                this.renderPatientDashboard();
            } else {
                nav.innerHTML = `
                    <a href="#" class="nav-item active" onclick="app.ui.renderDoctorDashboard(); return false;">
                        <i class="fa-solid fa-hospital-user"></i> <span data-i18n="nav_patients">Patients</span>
                    </a>
                `;
                document.getElementById('doctorSearch').classList.remove('hidden');
                document.getElementById('patientDoctorSelect').classList.add('hidden');
                this.renderDoctorDashboard();
            }
            app.i18n.apply();
        },

        // ---------- PATIENT VIEWS ----------
        renderPatientDashboard() {
            const html = `
                <h1 class="page-title" data-i18n="my_profile">My Profile</h1>
                <div class="content-grid">
                    <div class="card">
                        <div class="card-header">
                            <h2 data-i18n="personal_info">Personal Information</h2>
                            <button class="btn secondary-btn small" onclick="app.patient.editProfile()" data-i18n="edit">Edit</button>
                        </div>
                        <div class="form-row">
                            <div class="form-group half"><label data-i18n="full_name">Name</label><input type="text" id="profName" value="${app.user.name}" disabled></div>
                            <div class="form-group half"><label data-i18n="national_id">ID</label><input type="text" id="profId" value="${app.user.id}" disabled></div>
                        </div>
                        <div class="form-row">
                            <div class="form-group half"><label data-i18n="phone">Phone</label><input type="tel" id="profPhone" value="${app.user.phone}" disabled></div>
                            <div class="form-group half"><label data-i18n="email">Email</label><input type="email" id="profEmail" value="${app.user.email}" disabled></div>
                        </div>
                        <div id="profileActions" class="hidden text-right mt-3">
                            <button class="btn text-btn mr-2" onclick="app.patient.cancelEdit()" data-i18n="cancel">Cancel</button>
                            <button class="btn primary-btn" onclick="app.patient.saveProfile()" data-i18n="save">Save</button>
                        </div>
                    </div>
                </div>

                <h2 class="page-title mt-5" data-i18n="my_prescriptions">My Prescriptions</h2>
                <div class="content-grid" id="patientPrescriptionsList"></div>
            `;
            document.getElementById('mainView').innerHTML = html;
            app.patient.loadPrescriptions();
            app.i18n.apply();
        },
        renderChatView() {
            // Reused for both doctor and patient
            const isDoc = app.user.role === 'doctor';
            const partner = app.currentChatPartner;
            
            if (!partner) {
                document.getElementById('mainView').innerHTML = `<h2 class="text-center mt-5 text-muted" data-i18n="select_chat_partner">Select someone to chat with</h2>`;
                app.i18n.apply();
                return;
            }

            const html = `
                <div class="card" style="height: 70vh; display: flex; flex-direction: column;">
                    <div class="card-header" style="background: var(--bg-main); margin: -24px -24px 20px -24px; padding: 24px; border-radius: 12px 12px 0 0;">
                        <div style="display:flex; align-items:center;">
                            ${isDoc ? `<button class="icon-btn mr-2" onclick="app.ui.renderDoctorWorkspace()" title="Back"><i class="fa-solid fa-arrow-left"></i></button>` : ''}
                            <div class="avatar" style="width: 48px; height: 48px; font-size: 20px;">${partner.name.charAt(0)}</div>
                            <div style="margin-left: 16px;">
                                <h2 style="margin:0">${partner.name}</h2>
                                <p class="text-muted" style="margin:0; font-size:13px;">${app.translations[app.lang]['role_'+partner.role]}</p>
                            </div>
                        </div>
                    </div>
                    <div id="chatMessages" style="flex: 1; overflow-y: auto; padding: 0 10px; display: flex; flex-direction: column; gap: 12px;"></div>
                    <div style="display: flex; gap: 12px; margin-top: 20px; border-top: 1px solid var(--border); padding-top: 20px;">
                        <input type="text" id="chatInput" placeholder="${app.translations[app.lang].type_message}" style="flex:1; padding: 12px; border: 1px solid var(--border); border-radius: 20px; outline:none;" onkeypress="if(event.key==='Enter') app.chat.send()">
                        <button class="btn primary-btn" onclick="app.chat.send()" style="border-radius: 20px;"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
            `;
            document.getElementById('mainView').innerHTML = html;
            app.chat.loadMessages();
            app.i18n.apply();
        },

        // ---------- DOCTOR VIEWS ----------
        renderDoctorDashboard() {
            document.getElementById('mainView').innerHTML = `
                <div class="text-center mt-5">
                    <i class="fa-solid fa-user-doctor" style="font-size: 80px; color: var(--border); margin-bottom: 24px;"></i>
                    <h1 class="page-title mb-2" data-i18n="doctor_welcome">Welcome, Doctor</h1>
                    <p class="text-muted" data-i18n="doctor_instruct">Use the search bar above to find a patient.</p>
                </div>
            `;
            app.i18n.apply();
        },
        renderDoctorWorkspace() {
            const p = app.currentPatient;
            if (!p) return this.renderDoctorDashboard();

            const html = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h1 class="page-title m-0" data-i18n="patient_workspace">Patient Workspace</h1>
                    <button class="btn secondary-btn" onclick="app.currentChatPartner=app.currentPatient; app.ui.renderChatView();"><i class="fa-solid fa-message"></i> Message Patient</button>
                </div>
                
                <div class="content-grid">
                    <div class="card" style="background: linear-gradient(135deg, #f8f9fa, #eef2ff); border-left: 4px solid var(--primary);">
                        <div style="display:flex; align-items:center; gap: 20px;">
                            <div class="avatar" style="width:64px;height:64px;font-size:24px;">${p.name.charAt(0)}</div>
                            <div>
                                <h2>${p.name}</h2>
                                <p class="text-muted"><i class="fa-solid fa-id-card"></i> ${p.id} &nbsp;|&nbsp; <i class="fa-solid fa-phone"></i> ${p.phone} &nbsp;|&nbsp; <i class="fa-solid fa-envelope"></i> ${p.email}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Prescribe Form -->
                    <div class="card">
                        <div class="card-header"><h2 data-i18n="prescribe_new">Write Prescription</h2></div>
                        <div class="form-group">
                            <label data-i18n="medications">Medications</label>
                            <input type="text" id="rxMeds" placeholder="e.g. Paracetamol 500mg, Amoxicillin">
                        </div>
                        <div class="form-group">
                            <label data-i18n="notes">Doctor's Notes</label>
                            <input type="text" id="rxNotes" placeholder="Instructions for the patient">
                        </div>
                        <div class="text-right">
                            <button class="btn primary-btn" onclick="app.doctor.prescribe()" data-i18n="send_prescription">Send Prescription</button>
                        </div>
                    </div>

                    <h2 class="mt-4" data-i18n="my_prescriptions">Prescriptions History</h2>
                    <div id="doctorPrescriptionsList"></div>
                </div>
            `;
            document.getElementById('mainView').innerHTML = html;
            app.doctor.loadPrescriptions();
            app.i18n.apply();
        }
    },

    patient: {
        initDoctorDropdown() {
            const docs = app.db.getDoctors();
            const sel = document.getElementById('doctorSelectMenu');
            // Keep first option
            while (sel.options.length > 1) sel.remove(1);
            docs.forEach(d => {
                const opt = document.createElement('option');
                opt.value = d.id;
                opt.textContent = `Dr. ${d.name}`;
                sel.appendChild(opt);
            });
        },
        selectDoctorChat(docId) {
            if (!docId) {
                app.ui.renderPatientDashboard();
                return;
            }
            app.currentChatPartner = app.db.getUserById(docId);
            app.ui.renderChatView();
        },
        editProfile() {
            ['profName','profPhone','profEmail'].forEach(id => document.getElementById(id).disabled=false);
            document.getElementById('profileActions').classList.remove('hidden');
        },
        cancelEdit() {
            ['profName','profPhone','profEmail'].forEach(id => document.getElementById(id).disabled=true);
            document.getElementById('profileActions').classList.add('hidden');
            document.getElementById('profName').value = app.user.name;
            document.getElementById('profPhone').value = app.user.phone;
            document.getElementById('profEmail').value = app.user.email;
        },
        saveProfile() {
            app.user.name = document.getElementById('profName').value;
            app.user.phone = document.getElementById('profPhone').value;
            app.user.email = document.getElementById('profEmail').value;
            app.db.saveUser(app.user);
            app.ui.toast(app.lang==='en'?"Saved":"تم الحفظ");
            document.getElementById('sidebarName').textContent = app.user.name;
            this.cancelEdit();
        },
        loadPrescriptions() {
            const list = app.db.getPrescriptionsForPatient(app.user.id).reverse();
            const container = document.getElementById('patientPrescriptionsList');
            if (!container) return;
            
            if (list.length === 0) {
                container.innerHTML = `<p class="text-muted" data-i18n="no_prescriptions">No prescriptions found.</p>`;
                return;
            }

            container.innerHTML = list.map(rx => {
                const doc = app.db.getUserById(rx.doctorId);
                const dName = doc ? doc.name : 'Unknown';
                const dte = new Date(rx.date).toLocaleDateString();
                return `
                    <div class="card" style="border-left: 4px solid var(--success); margin-bottom: 16px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <h3 style="margin:0; color:var(--text-main);"><i class="fa-solid fa-pills" style="color:var(--success)"></i> ${app.translations[app.lang].prescribe_new}</h3>
                            <span class="text-muted" style="font-size:12px;">${dte}</span>
                        </div>
                        <p style="margin-bottom:8px;"><strong>${app.translations[app.lang].medications}:</strong> ${rx.medications}</p>
                        <p style="margin-bottom:16px;"><strong>${app.translations[app.lang].notes}:</strong> ${rx.notes}</p>
                        <div style="background:var(--bg-main); padding: 8px 12px; border-radius:6px; font-size:12px; font-weight:600;">
                            ${app.translations[app.lang].prescribed_by} ${dName}
                        </div>
                    </div>
                `;
            }).join('');
        }
    },

    doctor: {
        searchPatient() {
            const id = document.getElementById('patientSearchInput').value;
            const p = app.db.getUserById(id);
            if (!p || p.role !== 'patient') {
                app.ui.toast(app.lang==='en'?"Patient not found!":"المريض غير موجود!", "error");
                return;
            }
            app.currentPatient = p;
            app.ui.renderDoctorWorkspace();
        },
        prescribe() {
            const meds = document.getElementById('rxMeds').value;
            const notes = document.getElementById('rxNotes').value;
            if (!meds) return app.ui.toast("Medications cannot be empty", "error");

            app.db.savePrescription({
                doctorId: app.user.id,
                patientId: app.currentPatient.id,
                medications: meds,
                notes: notes
            });

            app.ui.toast(app.lang==='en'?"Prescription Sent":"تم الإرسال", "success");
            document.getElementById('rxMeds').value = '';
            document.getElementById('rxNotes').value = '';
            this.loadPrescriptions();
        },
        loadPrescriptions() {
            const list = app.db.getPrescriptionsForPatient(app.currentPatient.id).reverse();
            const container = document.getElementById('doctorPrescriptionsList');
            if (!container) return;
            
            if (list.length === 0) {
                container.innerHTML = `<p class="text-muted" data-i18n="no_prescriptions">No prescriptions found.</p>`;
                return;
            }

            container.innerHTML = list.map(rx => {
                const dte = new Date(rx.date).toLocaleDateString();
                return `
                    <div class="card mb-2" style="padding:16px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                            <strong>${rx.medications}</strong>
                            <span class="text-muted" style="font-size:12px;">${dte}</span>
                        </div>
                        <p class="text-muted" style="font-size:14px; margin:0;">${rx.notes}</p>
                    </div>
                `;
            }).join('');
        }
    },

    chat: {
        loadMessages() {
            const container = document.getElementById('chatMessages');
            if (!container) return;
            
            const msgs = app.db.getThread(app.user.id, app.currentChatPartner.id);
            
            if (msgs.length === 0) {
                container.innerHTML = `<p class="text-center text-muted mt-5">${app.translations[app.lang].no_messages}</p>`;
                return;
            }

            container.innerHTML = msgs.map(m => {
                const me = m.senderId === app.user.id;
                // Chat bubble UI
                return `
                    <div style="display:flex; justify-content: ${me ? 'flex-end' : 'flex-start'}">
                        <div style="max-width: 70%; padding: 12px 16px; border-radius: 16px; 
                            background: ${me ? 'var(--primary)' : 'var(--bg-main)'}; 
                            color: ${me ? 'white' : 'var(--text-main)'};
                            border-bottom-${me ? 'right' : 'left'}-radius: 4px;">
                            ${m.content}
                            <div style="font-size: 10px; opacity: 0.7; margin-top: 4px; text-align: right;">
                                ${new Date(m.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            
            // Auto scroll to bottom
            container.scrollTop = container.scrollHeight;
        },
        send() {
            const i = document.getElementById('chatInput');
            if (!i || !i.value.trim()) return;

            app.db.saveMessage(app.user.id, app.currentChatPartner.id, i.value.trim());
            i.value = '';
            this.loadMessages();
        }
    },

    i18n: {
        init() {
            const saved = localStorage.getItem('mr_lang');
            if (saved) app.lang = saved;
            this.apply();
        },
        toggle() {
            app.lang = app.lang === 'en' ? 'ar' : 'en';
            localStorage.setItem('mr_lang', app.lang);
            this.apply();
            
            // Re-render current view to catch dynamic data
            if (app.user) {
                if (app.currentChatPartner && document.getElementById('chatMessages')) {
                    app.ui.renderChatView();
                } else if (app.user.role === 'patient') {
                    app.ui.renderPatientDashboard();
                } else if (app.user.role === 'doctor') {
                    if (app.currentPatient) app.ui.renderDoctorWorkspace();
                    else app.ui.renderDoctorDashboard();
                }
            } else {
                if(document.getElementById('loginForm').classList.contains('hidden')) app.ui.showRegister();
                else app.ui.showLogin();
            }
        },
        apply() {
            document.documentElement.setAttribute('dir', app.lang === 'ar' ? 'rtl' : 'ltr');
            document.getElementById('langText').textContent = app.translations[app.lang].lang_name;

            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (app.translations[app.lang][key]) {
                    if (el.tagName === 'INPUT' && el.getAttribute('data-i18n-prop')) {
                        el.setAttribute(el.getAttribute('data-i18n-prop'), app.translations[app.lang][key]);
                    } else {
                        el.textContent = app.translations[app.lang][key];
                    }
                }
            });
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.db.init();
    app.i18n.init();
    app.auth.init();
});
