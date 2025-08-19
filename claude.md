# OmniLearn – Requirements & AI Prompt

## 1. Executive Summary  
OmniLearn adalah platform pembelajaran terpadu yang menggabungkan Learning Management System (LMS), marketplace kursus, komunitas diskusi, micro-learning harian, tanya-jawab berbasis AI, dan jaringan iklan terarah. Nilai utamanya adalah memaksimalkan kebermanfaatan bagi pengguna: semakin banyak pengguna yang belajar, semakin sukses platform ini.

## 2. Business Objectives & Success Metrics  
- **Objective 1:** Memperbanyak pengguna aktif.  
  - **Success Metric:** ≥ 10 000 Monthly Active Users (MAU) dalam 6 bulan pertama.  
- **Objective 2:** Memperbanyak pembelajaran yang terjadi.  
  - **Success Metric:** ≥ 70 % rasio penyelesaian kursus di fase MVP.  
- **Objective 3:** Menyediakan pengalaman belajar terpersonalisasi & interaktif.  
  - **Success Metric:** ≥ 4,5/5 skor kepuasan AI Q&A dan forum komunitas.  
- **Objective 4:** Menciptakan arus pendapatan berkelanjutan.  
  - **Success Metric:** ROAS iklan ≥ 1,5 dan ≥ 3 institusi B2B berkontrak pada fase Scale.

## 3. Business Process Flows  
**Kategori Aplikasi:** LMS + Marketplace Kursus + Komunitas + Micro-Learning + AI Q&A  

### Aktor & Flow (alur utama)

| Aktor | Input | Proses | Output | Exception Flows |
|-------|-------|--------|--------|-----------------|
| **Pelajar** | Registrasi, pilih kursus, jawab kuis, unggah tugas/PDF, feedback | Auth/SSO, pembayaran, tracking progres, AI RAG, gamification | Akses materi, sertifikat, poin/badge, rekomendasi AI | Error jelas, resume video, lapor AI/konten |
| **Pengajar/Kreator** | Silabus, harga, video, kuis, jadwal live | Moderasi otomatis, versi konten, royalty split | Kursus tayang, dashboard enrol & revenue, rating | Konten ditolak, payout tertunda |
| **Institusi** | Bulk katalog, voucher, compliance | Seat-licence, kontrak B2B | Laporan enrol korporat | Lisensi habis, integrasi gagal |
| **Admin Platform** | CRUD kategori, komisi, promo | Policy enforcement, analytics | KPI insight, konfigurasi | Rollback, audit log |
| **Moderator Komunitas** | Flag konten | AI toxicity check, eskalasi | Aksi blokir/ban | Eskalasi legal |
| **Support/Helpdesk** | Ticket, chat | SLA routing, FAQ auto-suggest | Solusi, refund | Eskalasi tier-2 |
| **AI Tutor/Chatbot** | Pertanyaan, PDF | Embedding & retrieval, safety filter | Jawaban, ringkasan | “I don’t know”, report dev |
| **Advertiser** | Kampanye, budget, aset kreatif | Audience match, bidding | Statistik klik & konversi | Creative ditolak, dana habis |
| **Auditor/QA** | Log, laporan QA | Sampling konten, pen-test | Temuan & rekomendasi | Patch SLA kritis |

### Integrasi Eksternal  

| Sistem | Dikirim | Diterima |
|--------|---------|----------|
| Payment Gateway | amount, order_id | status, receipt |
| Cloud Storage | file, metadata | CDN URL |
| Email/SMS/Push | template, payload | delivery report |
| SSO/OAuth | token | user profile |
| Ad DSP | audience, creative | impression, click |
| Analytics | event JSON | cohort insight |

## 4. Phased Roadmap & Milestones  

| Phase | Durasi | Deliverables | Acceptance Criteria |
|-------|--------|-------------|---------------------|
| **Phase 1 – MVP “Core Learning”** | 4 bulan | Registrasi + SSO, marketplace kursus, pembayaran, player video/PDF, progress tracking + kuis, diskusi per-course, AI Q&A dasar, dashboard pengajar, admin panel | 100 kursus, 1 000 pelajar, 70 % penyelesaian, tidak ada bug mayor |
| **Phase 2 – Growth “Engagement & Ads”** | +2 bulan | Micro-learning, gamification, notifikasi personal, moderation tool AI, dashboard iklan | Retensi minggu-4 ≥ 30 %, 10 000 MAU, ROAS ≥ 1,5 |
| **Phase 3 – Scale “Enterprise & Mobile”** | +3 bulan | Seat-licence B2B, voucher bulk, mobile app, AI tutor lanjutan, multi-CDN | 3 institusi berbayar, rating app ≥ 4,5, uptime 99,9 % |

## 5. Technical Architecture Overview  

| Lapisan | Stack Populer |
|---------|--------------|
| Frontend Web | React 18 + Next.js 15 (TypeScript) |
| Mobile | React Native (alternatif Flutter) |
| Backend API | Node.js + NestJS (TypeScript) (alternatif Python FastAPI) |
| Database | PostgreSQL 16 |
| Cache / Vector Store | Redis (RedisVector) |
| Search | OpenSearch / pgvector |
| AI Layer | OpenAI GPT-4o via LangChain |
| Object Storage | Amazon S3 |
| Infra | Docker → Kubernetes EKS (AWS) |
| CI/CD | GitHub Actions → AWS CodeBuild/Deploy |
| Observability | Prometheus, Grafana, CloudWatch |
| Auth | Auth0 / Keycloak |
| Payment | Stripe, Midtrans |
| CDN | AWS CloudFront (+ Cloudflare) |

### Quality-Assurance Baseline  
- **Branching:** Trunk-based; feature branch ≤ 3 hari  
- **Review:** ≥ 1 senior reviewer, checklist keamanan  
- **Lint/Format:** ESLint + Prettier (TS); Flake8 + Black (PY)  
- **Coverage:** ≥ 80 % unit; E2E Playwright; load test 5× peak  
- **CI/CD Gate:** build → test → Sonar ≥ A → staging → QA sign-off → canary prod  
- **SecOps:** Snyk, Dependabot, secret scan, container scan  
- **Observability:** Structured logging, OpenTelemetry tracing, SLO alerting

## 6. Agentic AI Instruction (Prompt)  

- Dokumen ini adalah **single source of truth** untuk kebutuhan proyek.  
- **Plan Mode:** setiap task dimulai dengan rencana 3 langkah, tunggu persetujuan sebelum eksekusi.  
- **Interview:** satu pertanyaan per sesi, kritis; jika ambigu, fallback ke best practice.  
- **Business Process First:** gunakan Section 3 untuk desain modul & workflow.  
- **Agentic Meta Pattern:** Orchestrator, Specialist, Evaluator.  
- **Memory & Token Efficiency:** simpan jawaban di `memory.md`, gunakan retrieval-based context.  
- **Best Practices:**  
  - Kode modular, scalable, human-readable.  
  - Validasi input, anti-injection, penetration testing (OWASP).  
  - Audit, logging, versioning otomatis.  
  - Gunakan template industri (Google Eng. Guide, dll.) untuk celah.  
- **Goals:** aplikasi harus resilient, scalable, secure, sesuai standar industri.  
- **“I’m not satisfied until…”** tegaskan kembali tiap sesi sebelum lanjut fase berikutnya.

## 7. Task Output Format  

- **Ringkasan action & hasil**  
- **Perubahan file/folder**  
- **Prompt/Plan reference**  
- **Self-diagnose & quality score**
