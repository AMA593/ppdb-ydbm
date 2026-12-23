/*
 * PPDB Darussalam Bermi Mijen - app.js
 * Versi: 1.0
 * Deskripsi: Interaksi, Animasi, Validasi Form Multi-Step, dan LocalStorage.
 * Menggunakan Vanilla JS (ES6 Modules).
 */
    

document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'ppdb_darussalam_draft_v1';
    // GANTI URL DI BAWAH DENGAN URL DEPLOY GOOGLE APPS SCRIPT
    const scriptURL = 'https://script.google.com/macros/s/AKfycbwvvbfP69ui5bFJLXC5yeI-DuoVCyh1WnQxxZCBdCKFGru6TWG5Cz2UCS0WqryPAYHl/exec';
    const PANITIA_WA = '6283842867988';
    // =====================================
    // 1. HEADER & NAVIGATION
    // =====================================
    const header = document.getElementById('main-header');
    const menuToggle = document.getElementById('menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navLinks = mainNav.querySelectorAll('a');

    const closeMobileMenu = () => {
        if (mainNav.classList.contains('open')) {
            mainNav.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    };

    // Sticky Header
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        mainNav.classList.toggle('open');
    });

    // Close mobile menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // =====================================
    // 2. SCROLL REVEAL ANIMATION (Intersection Observer)
    // =====================================
    const revealElements = document.querySelectorAll('.reveal-item');
    
    // Periksa reduced-motion
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion) {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1 // Mulai tampil saat 10% elemen terlihat
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target); // Hanya tampil sekali
                }
            });
        }, observerOptions);

        revealElements.forEach(el => observer.observe(el));
    } else {
        // Jika reduced motion aktif, pastikan semua elemen terlihat
        revealElements.forEach(el => el.classList.add('visible'));
    }


    // =====================================
    // 3. HERO CARD PARALLAX (Parallax Ringan)
    // =====================================
    const heroSection = document.getElementById('hero');
    const heroCard = document.getElementById('hero-card-parallax');

    if (heroSection && heroCard && !reducedMotion) {
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width; // 0 to 1
            const y = (e.clientY - rect.top) / rect.height; // 0 to 1

            // Map (0 to 1) to (-15 to 15) for rotation and (-5 to 5) for translation
            const xRot = (y - 0.5) * 30; // Tilt based on Y mouse pos
            const yRot = (x - 0.5) * -30; // Tilt based on X mouse pos
            const xTrans = (x - 0.5) * 10;
            const yTrans = (y - 0.5) * 10;

            // Gunakan transform: translate3d untuk memanfaatkan hardware acceleration
            heroCard.style.transform = `
                perspective(1000px)
                rotateX(${xRot}deg)
                rotateY(${yRot}deg)
                translate3d(${xTrans}px, ${yTrans}px, 0)
            `;
        });

        // Reset transformasi saat mouse keluar
        heroSection.addEventListener('mouseleave', () => {
            heroCard.style.transform = `
                perspective(1000px)
                rotateX(0deg)
                rotateY(0deg)
                translate3d(0, 0, 0)
            `;
        });
    }

    // =====================================
    // 4. PROGRAM TABS
    // =====================================
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;

            // Hapus 'active' dari semua tombol dan konten
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Tambahkan 'active' ke tombol yang diklik
            button.classList.add('active');

            // Tampilkan konten yang sesuai
            const activeContent = document.querySelector(`.tab-content[data-tab-content="${targetTab}"]`);
            if (activeContent) {
                activeContent.classList.add('active');
            }
        });
    });

    // =====================================
    // 5. FORM PENDAFTARAN + LOCALSTORAGE AUTOSAVE
    // =====================================
    const form = document.getElementById('pendaftaranForm');
    const submitBtn = document.getElementById('submitBtn');
    const statusBox = document.getElementById('status');
    const draftBanner = document.getElementById('draftBanner');
    const resetBtn = document.getElementById('resetBtn');
    const modal = document.getElementById('submitModal');
    const summaryBox = document.getElementById('summary');
    const waLink = document.getElementById('waLink');

    const textFields = ['nama', 'tgl_lahir', 'jk', 'ayah', 'pekerjaan', 'telp', 'alamat'];
    const unitFees = {
        pondok: 1325000,
        madin: 275000,
        tq: 350000,
        sdp: 100000,
        mts: 1100000,
        smk: 1200000,
        stais: 875000,
    };
    const unitLabels = {
        pondok: 'Pondok',
        madin: 'Madin',
        tq: "Tahfidzul Qur'an",
        sdp: 'SD Plus',
        mts: 'MTs',
        smk: 'SMK',
        stais: 'STAIS',
        tpq: 'TPQ',
    };
    const unitSheetValues = {
        madin: 'Madin',
        tq: 'TQ',
        tpq: 'TPQ',
        sdp: 'SDP',
        mts: 'MTs',
        smk: 'SMK',
        stais: 'STAIS',
    };
    const formatRupiah = (amount) => 'Rp ' + amount.toLocaleString('id-ID');

    function getMonthlySyahriah(pesantrenKey, formalKey) {
        if (formalKey === 'sdp') {
            return { amount: 675000, label: 'Rp 675.000 / bulan (SD Plus)' };
        }
        if (pesantrenKey === 'tq') {
            return { amount: 600000, label: 'Rp 600.000 / bulan (Tahfidz)' };
        }
        if (pesantrenKey === 'madin') {
            return { amount: 575000, label: 'Rp 575.000 / bulan (Madin)' };
        }
        return null;
    }

    const formEstimateTotal = document.getElementById('formEstimateTotal');
    const formEstimateSub = document.getElementById('formEstimateSub');

    function getSelectedRadio(groupForm, radioName) {
        if (!groupForm) return '';
        const checked = groupForm.querySelector(`input[name="${radioName}"]:checked`);
        return checked ? checked.value : '';
    }

    function updateFormEstimate() {
        if (!form || !formEstimateTotal || !formEstimateSub) return;
        const pesantren = getSelectedRadio(form, 'program_pesantren');
        const formal = getSelectedRadio(form, 'sekolah_formal');

        let total = unitFees.pondok;
        const parts = ['Pondok'];
        if (pesantren) {
            if (unitFees[pesantren]) total += unitFees[pesantren];
            parts.push(unitLabels[pesantren]);
        }
        if (formal && unitFees[formal]) {
            total += unitFees[formal];
            parts.push(unitLabels[formal]);
        }

        formEstimateTotal.textContent = formatRupiah(total);

        if (pesantren) {
            const monthly = getMonthlySyahriah(pesantren, formal);
            const extra = [];
            if (pesantren === 'tpq') extra.push('biaya TPQ konfirmasi ke panitia');
            if (monthly) extra.push('Syahriah ' + monthly.label);
            if (!formal) extra.push('tanpa sekolah formal');
            formEstimateSub.textContent = `${parts.join(', ')}${extra.length ? ' · ' + extra.join(' · ') : ''}`;
        } else {
            formEstimateSub.textContent = `${parts.join(', ')} · pilih program pesantren (sekolah formal tidak wajib)`;
        }
    }

    let isSubmitting = false;

    function showStatus(message, type) {
        if (!statusBox) return;
        statusBox.textContent = message;
        statusBox.className = 'status ' + type;
        statusBox.hidden = false;
    }

    function clearStatus() {
        if (!statusBox) return;
        statusBox.hidden = true;
        statusBox.textContent = '';
    }

    function hasFilledFields(draft) {
        return textFields.some((name) => typeof draft[name] === 'string' && draft[name].trim().length > 0);
    }

    function hasData(draft) {
        return (
            hasFilledFields(draft) ||
            Boolean(draft.program_pesantren) ||
            Boolean(draft.sekolah_formal)
        );
    }

    function syncDraftBanner(draft) {
        if (!draftBanner) return;
        draftBanner.hidden = !hasFilledFields(draft);
    }

    function saveDraft() {
        if (!form) return;
        const draft = {};
        textFields.forEach((name) => {
            draft[name] = form.elements[name].value;
        });
        draft.program_pesantren = getSelectedRadio(form, 'program_pesantren');
        draft.sekolah_formal = getSelectedRadio(form, 'sekolah_formal');
        draft.persetujuan = form.elements.persetujuan.checked;

        syncDraftBanner(draft);

        try {
            if (hasData(draft)) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }
        } catch {
            // Abaikan error penyimpanan browser
        }
    }

    function setRadioValue(groupForm, radioName, value) {
        if (!groupForm || typeof value !== 'string') return;
        const radio = groupForm.querySelector(`input[name="${radioName}"][value="${value}"]`);
        if (radio) radio.checked = true;
    }

    function loadDraft() {
        if (!form) return;
        if (draftBanner) draftBanner.hidden = true;
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return;
            const draft = JSON.parse(saved);
            textFields.forEach((name) => {
                if (typeof draft[name] === 'string') {
                    form.elements[name].value = draft[name];
                }
            });

            if (typeof draft.program_pesantren === 'string' && draft.program_pesantren) {
                setRadioValue(form, 'program_pesantren', draft.program_pesantren);
            } else if (draft.madin) {
                setRadioValue(form, 'program_pesantren', 'madin');
            } else if (draft.tq) {
                setRadioValue(form, 'program_pesantren', 'tq');
            } else if (draft.tpq) {
                setRadioValue(form, 'program_pesantren', 'tpq');
            }

            if (typeof draft.sekolah_formal === 'string') {
                setRadioValue(form, 'sekolah_formal', draft.sekolah_formal);
            } else if (draft.sdp) {
                setRadioValue(form, 'sekolah_formal', 'sdp');
            } else if (draft.mts) {
                setRadioValue(form, 'sekolah_formal', 'mts');
            } else if (draft.smk) {
                setRadioValue(form, 'sekolah_formal', 'smk');
            } else if (draft.stais) {
                setRadioValue(form, 'sekolah_formal', 'stais');
            }
            if (typeof draft.persetujuan === 'boolean') {
                form.elements.persetujuan.checked = draft.persetujuan;
            }
            syncDraftBanner(draft);
        } catch {
            if (draftBanner) draftBanner.hidden = true;
            try {
                localStorage.removeItem(STORAGE_KEY);
            } catch {
                // Abaikan
            }
        }
    }

    function addSummaryRow(label, value) {
        if (!summaryBox) return;
        const p = document.createElement('p');
        const k = document.createElement('span');
        const v = document.createElement('span');
        k.textContent = label;
        v.textContent = value;
        p.append(k, v);
        summaryBox.appendChild(p);
    }

    if (form) {
        loadDraft();
        updateFormEstimate();
        form.addEventListener('input', () => {
            saveDraft();
            updateFormEstimate();
        });
        form.addEventListener('change', () => {
            saveDraft();
            updateFormEstimate();
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                form.reset();
                clearStatus();
                updateFormEstimate();
                try {
                    localStorage.removeItem(STORAGE_KEY);
                } catch {
                    // Abaikan
                }
                if (draftBanner) draftBanner.hidden = true;
            });
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (isSubmitting) return;
            clearStatus();

            const emptyField = textFields.find((name) => !form.elements[name].value.trim());
            if (emptyField) {
                showStatus('Mohon lengkapi seluruh kolom data diri.', 'error');
                form.elements[emptyField].focus();
                return;
            }

            const telp = form.elements.telp.value.trim();
            if (telp.replace(/\D/g, '').length < 9) {
                showStatus('Mohon masukkan nomor WhatsApp yang valid.', 'error');
                form.elements.telp.focus();
                return;
            }

            const pesantren = getSelectedRadio(form, 'program_pesantren');
            if (!pesantren) {
                showStatus('Pilih salah satu program pesantren: Madin, Tahfidzul Qur\'an, atau TPQ.', 'error');
                const firstPesantren = form.querySelector('input[name="program_pesantren"]');
                if (firstPesantren) firstPesantren.focus();
                return;
            }

            const formal = getSelectedRadio(form, 'sekolah_formal');

            if (!form.elements.persetujuan.checked) {
                showStatus('Centang pernyataan persetujuan terlebih dahulu.', 'error');
                form.elements.persetujuan.focus();
                return;
            }

            const nama = form.elements.nama.value.trim();
            const jk = form.elements.jk.value;
            const ayah = form.elements.ayah.value.trim();

            const selectedLabels = ['Pondok', unitLabels[pesantren]];
            if (formal) selectedLabels.push(unitLabels[formal]);
            const unitText = selectedLabels.join(', ');
            const totalFee = unitFees.pondok + (unitFees[pesantren] || 0) + (formal ? (unitFees[formal] || 0) : 0);
            const feeText = pesantren === 'tpq'
                ? `${formatRupiah(totalFee)} (+ biaya TPQ)`
                : formatRupiah(totalFee);
            const monthly = getMonthlySyahriah(pesantren, formal);

            // Kirim nama kolom yang sama dengan Google Sheet asal
            const formData = new FormData();
            textFields.forEach((name) => formData.set(name, form.elements[name].value.trim()));
            formData.set(pesantren, unitSheetValues[pesantren]);
            if (formal) formData.set(formal, unitSheetValues[formal]);
            formData.set('persetujuan', 'on');

            isSubmitting = true;
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Mengirim...';
            }

            try {
                await fetch(scriptURL, {
                    method: 'POST',
                    body: formData,
                    mode: 'no-cors',
                });

                if (summaryBox) {
                    summaryBox.innerHTML = '';
                    addSummaryRow('Nama', nama);
                    addSummaryRow('Jenis Kelamin', jk);
                    addSummaryRow('Orang Tua/Wali', ayah);
                    addSummaryRow('No WA', telp);
                    addSummaryRow('Unit', unitText);
                    addSummaryRow('Biaya Awal', feeText);
                    if (monthly) {
                        addSummaryRow('Syahriah Bulanan', monthly.label);
                    } else if (pesantren === 'tpq') {
                        addSummaryRow('Syahriah Bulanan', 'Konfirmasi ke panitia');
                    }
                }

                if (waLink) {
                    const pesan = `Assalamu'alaikum Panitia PPDB Darussalam. Saya sudah daftar online atas nama ${nama} (${jk}), Wali: ${ayah}, Unit: ${unitText}, Estimasi Biaya Awal: ${feeText}${monthly ? `, Syahriah: ${monthly.label}` : ''}, No WA: ${telp}.`;
                    waLink.href = `https://wa.me/${PANITIA_WA}?text=${encodeURIComponent(pesan)}`;
                }

                showStatus('Pendaftaran berhasil dikirim!', 'success');
                form.reset();
                updateFormEstimate();
                try {
                    localStorage.removeItem(STORAGE_KEY);
                } catch {
                    // Abaikan
                }
                if (draftBanner) draftBanner.hidden = true;
                if (modal) modal.hidden = false;
            } catch (error) {
                console.error('Gagal kirim:', error);
                showStatus('Pendaftaran gagal dikirim. Periksa koneksi lalu coba lagi.', 'error');
            } finally {
                isSubmitting = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Submit Pendaftaran';
                }
            }
        });
    }

    // =====================================
    // 6. MODAL KONFIRMASI & GALLERY LIGHTBOX
    // =====================================
    function closeSubmitModal() {
        if (modal) modal.hidden = true;
    }

    const closeModalX = document.getElementById('closeModalX');
    const closeModalBtn = document.getElementById('closeModalBtn');
    if (closeModalX) closeModalX.addEventListener('click', closeSubmitModal);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeSubmitModal);
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) closeSubmitModal();
        });
    }

    const galleryModal = document.getElementById('gallery-modal');
    const openGalleryBtn = document.getElementById('open-gallery-btn');
    const galleryThumbBtn = document.getElementById('gallery-thumbnail-btn');
    const closeGalleryBtn = document.getElementById('close-gallery-btn');

    const openGallery = () => {
        if (galleryModal) galleryModal.hidden = false;
    };
    const closeGallery = () => {
        if (galleryModal) galleryModal.hidden = true;
    };

    if (openGalleryBtn) openGalleryBtn.addEventListener('click', openGallery);
    if (galleryThumbBtn) galleryThumbBtn.addEventListener('click', openGallery);
    if (closeGalleryBtn) closeGalleryBtn.addEventListener('click', closeGallery);
    if (galleryModal) {
        galleryModal.addEventListener('click', (event) => {
            if (event.target === galleryModal) closeGallery();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeMobileMenu();
            closeSubmitModal();
            closeGallery();
        }
    });

    // Kalkulator Biaya Administrasi
    const feeCalculator = document.getElementById('feeCalculator');
    if (feeCalculator) {
        const calcRadios = feeCalculator.querySelectorAll('.calc-radio');
        const calcTotal = document.getElementById('calcTotal');
        const calcSelectedText = document.getElementById('calcSelectedText');
        const calcSyahriah = document.getElementById('calcSyahriah');
        const calcPesantrenPrice = document.getElementById('calcPesantrenPrice');
        const calcFormalPrice = document.getElementById('calcFormalPrice');
        const calcBreakdownBtn = document.getElementById('calcBreakdownBtn');
        const calcBreakdown = document.getElementById('calcBreakdown');
        const calcApplyBtn = document.getElementById('calcApplyBtn');

        const unitBreakdowns = {
            pondok: [
                ['Pendaftaran', 100000],
                ['Almari', 150000],
                ['Seragam jas', 175000],
                ['Air minum', 125000],
                ['Syahriah', 50000],
                ['Kost makan', 400000],
                ['Peralatan makan', 25000],
                ['Infaq', 200000],
                ['Laundry', 100000],
            ],
            madin: [
                ['Pendaftaran', 50000],
                ['Seragam', 200000],
                ['Syahriah', 25000],
            ],
            tq: [
                ['Pendaftaran', 100000],
                ['Seragam', 200000],
                ['Syahriah', 50000],
            ],
            sdp: [
                ['Pendampingan', 100000],
            ],
            mts: [
                ['Seragam', 1000000],
                ['Infaq', 100000],
            ],
            smk: [
                ['Seragam', 1000000],
                ['Uang pangkal', 200000],
            ],
            stais: [
                ['Pendaftaran', 200000],
                ['Registrasi', 500000],
                ['Jas almameter', 175000],
            ],
        };

        const getCalcSelection = () => {
            const p = feeCalculator.querySelector('input[name="calc_pesantren"]:checked');
            const f = feeCalculator.querySelector('input[name="calc_formal"]:checked');
            return {
                pesantren: p ? p.value : '',
                formal: f ? f.value : '',
            };
        };

        const renderBreakdown = (pesantren, formal) => {
            if (!calcBreakdown) return;
            calcBreakdown.replaceChildren();

            const selectedUnits = ['pondok'];
            if (pesantren) selectedUnits.push(pesantren);
            if (formal) selectedUnits.push(formal);

            selectedUnits.forEach((unit) => {
                const group = document.createElement('div');
                group.className = 'calc-breakdown-group';

                const head = document.createElement('div');
                head.className = 'calc-breakdown-head';

                const title = document.createElement('span');
                title.textContent = unit === 'tq' ? 'Tahfidz' : unitLabels[unit];

                const subtotal = document.createElement('span');
                subtotal.textContent = unit === 'tpq' ? 'Konfirmasi WA' : formatRupiah(unitFees[unit] || 0);

                head.append(title, subtotal);
                group.appendChild(head);

                if (unit === 'tpq') {
                    const note = document.createElement('p');
                    note.className = 'calc-breakdown-note';
                    note.textContent = 'Biaya TPQ dikonfirmasi langsung ke panitia via WhatsApp.';
                    group.appendChild(note);
                } else {
                    const list = document.createElement('ul');
                    list.className = 'calc-breakdown-list';
                    (unitBreakdowns[unit] || []).forEach(([itemName, amount]) => {
                        const li = document.createElement('li');
                        const nameEl = document.createElement('span');
                        nameEl.textContent = itemName;
                        const amtEl = document.createElement('span');
                        amtEl.textContent = formatRupiah(amount);
                        li.append(nameEl, amtEl);
                        list.appendChild(li);
                    });
                    group.appendChild(list);
                }

                calcBreakdown.appendChild(group);
            });
        };

        const updateFeeTotal = () => {
            const { pesantren, formal } = getCalcSelection();
            const total = unitFees.pondok + (unitFees[pesantren] || 0) + (formal ? (unitFees[formal] || 0) : 0);
            const names = ['Pondok'];
            if (pesantren) names.push(pesantren === 'tq' ? 'Tahfidz' : unitLabels[pesantren]);
            if (formal) names.push(unitLabels[formal]);

            if (calcPesantrenPrice) {
                const isTpq = pesantren === 'tpq';
                calcPesantrenPrice.textContent = isTpq ? 'Konfirmasi WA' : formatRupiah(unitFees[pesantren] || 0);
                calcPesantrenPrice.classList.toggle('is-muted', isTpq);
            }

            if (calcFormalPrice) {
                const isEmpty = !formal;
                calcFormalPrice.textContent = isEmpty ? 'Rp 0' : formatRupiah(unitFees[formal] || 0);
                calcFormalPrice.classList.toggle('is-muted', isEmpty);
            }

            if (calcTotal) {
                calcTotal.textContent = formatRupiah(total);
            }
            if (calcSelectedText) {
                calcSelectedText.textContent = pesantren === 'tpq'
                    ? `${names.join(', ')} (biaya TPQ konfirmasi ke panitia)`
                    : names.join(', ');
            }
            if (calcSyahriah) {
                const monthly = getMonthlySyahriah(pesantren, formal);
                calcSyahriah.textContent = monthly ? monthly.label : (pesantren === 'tpq' ? 'Konfirmasi ke panitia' : '-');
            }

            renderBreakdown(pesantren, formal);
        };

        calcRadios.forEach((radio) => radio.addEventListener('change', updateFeeTotal));

        if (calcBreakdownBtn && calcBreakdown) {
            calcBreakdownBtn.addEventListener('click', () => {
                const isExpanded = calcBreakdownBtn.getAttribute('aria-expanded') === 'true';
                calcBreakdownBtn.setAttribute('aria-expanded', String(!isExpanded));
                calcBreakdownBtn.textContent = isExpanded ? 'Lihat rincian' : 'Sembunyikan rincian';
                calcBreakdown.hidden = isExpanded;
            });
        }

        if (calcApplyBtn) {
            calcApplyBtn.addEventListener('click', () => {
                const { pesantren, formal } = getCalcSelection();
                if (form) {
                    setRadioValue(form, 'program_pesantren', pesantren);
                    setRadioValue(form, 'sekolah_formal', formal);
                    saveDraft();
                    updateFormEstimate();
                    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        }

        updateFeeTotal();
    }

    // Accordion Logic (Biaya Administrasi)
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(accHeader => {
        accHeader.addEventListener('click', () => {
            const isExpanded = accHeader.getAttribute('aria-expanded') === 'true';
            const body = document.getElementById(accHeader.getAttribute('aria-controls'));

            document.querySelectorAll('.accordion-body').forEach(b => {
                if (b !== body) {
                    b.style.maxHeight = null;
                    b.previousElementSibling.setAttribute('aria-expanded', 'false');
                }
            });

            if (!isExpanded) {
                accHeader.setAttribute('aria-expanded', 'true');
                if (body) body.style.maxHeight = body.scrollHeight + 'px';
            } else {
                accHeader.setAttribute('aria-expanded', 'false');
                if (body) body.style.maxHeight = null;
            }
        });
    });
    // =====================================
    // 7. CAROUSEL (TESTIMONI)
    // =====================================
    const carousel = document.getElementById('testimoni-carousel');
    const nextBtn = document.querySelector('.carousel-nav .next');
    const prevBtn = document.querySelector('.carousel-nav .prev');

    if (carousel) {
        let currentSlide = 0;
        const totalSlides = carousel.children.length;
        // Tentukan jumlah item yang terlihat (3 untuk desktop, 1 untuk mobile)
        const getVisibleItems = () => window.innerWidth <= 768 ? 1 : (window.innerWidth <= 992 ? 2 : 3);
        
        const updateCarousel = () => {
            const visibleItems = getVisibleItems();
            const slideWidth = carousel.children[0].offsetWidth; // Dapatkan lebar satu slide/card
            
            // Batasi currentSlide agar tidak melebihi batas
            if (currentSlide > totalSlides - visibleItems) {
                currentSlide = totalSlides - visibleItems;
            }
            if (currentSlide < 0) {
                currentSlide = 0;
            }
            
            
            // Hitung nilai transform X
            const transformValue = -currentSlide * slideWidth;
            carousel.style.transform = `translateX(${transformValue}px)`;

            // Sembunyikan/Tampilkan tombol navigasi
            prevBtn.disabled = currentSlide === 0;
            nextBtn.disabled = currentSlide >= totalSlides - visibleItems;
        };

        nextBtn.addEventListener('click', () => {
            const visibleItems = getVisibleItems();
            if (currentSlide < totalSlides - visibleItems) {
                currentSlide++;
                updateCarousel();
            }
        });

        prevBtn.addEventListener('click', () => {
            if (currentSlide > 0) {
                currentSlide--;
                updateCarousel();
            }
        });

        // Update saat window di-resize
        window.addEventListener('resize', () => {
            // Reset ke slide 0 saat resize untuk menghindari masalah lebar transform
            currentSlide = 0;
            updateCarousel(); 
        });

        // Inisialisasi awal
        updateCarousel();
    }
});
