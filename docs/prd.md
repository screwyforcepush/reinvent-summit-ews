
# Early Warning System (EWS) – **Product Requirements Document (PRD)**  
*Version 0.9 • Option A “Observable Pipeline”*

---

## 1  Purpose & Background
Participants of the Reinvention Summit fill in handwritten **Scenario Worksheets** that capture potential “time-zero events” and early-warning signals across *STEEP* (Social, Technological, Economic, Environmental, Political) domains.  
The system must ingest photos of those worksheets, augment them with curated web evidence, score relevance, and deliver a professional, downloadable PDF—while **stream-casting every intermediate step to the browser** so users see progress in real time.

---

## 2  Goals & Success Metrics
| Goal | KPI / Target |
|------|--------------|
| Fast, transparent processing | ≤ 5 min median time per submission (95-th ≤ 10 min) |
| Rich evidence coverage | ≥ 5 qualified sources per STEEP bucket |
| User engagement | ≥ 80 % participants watch live log ≥ 75 % of pipeline duration |
| Reliability | ≤ 1 % submissions fail; auto-resume on reconnect |
| Report quality | 90 % users rate ≥ 4/5 on clarity & insight in post-event survey |

---

## 3  Scope
### In Scope
* **Image upload** from web UI (mobile-friendly).
* **Server-side OCR & extraction** of worksheet data (Gemini 2.5).
* **One Tavily query per STEEP bucket** constrained to trusted domains.
* **Gemini scoring** of Tavily hits; **Gemini narrative generation** for report.
* **PDF creation & storage** (Supabase Storage).
* **Real-time streaming** of pipeline stages to client (Server-Sent Events).
* Front-end timeline log, progress indicators, and download link.

---

## 4  Key User Stories
| ID | As a… | I want… | So that… |
|----|-------|---------|----------|
| U1 | Participant | to upload clear photos of my worksheet | the system can process my inputs. |
| U2 | Participant | to watch each processing step live | I trust the AI and stay engaged. |
| U3 | Participant | to download a polished PDF | I can reference results later. |
| U4 | Facilitator | to see status of all submissions | I can troubleshoot issues quickly. |

---

## 5  Functional Requirements
1. **Upload & Validation**  
   * Accept 1-2 images (JPEG/PNG ≤ 10 MB each).  
   * Return error for unreadable or missing images.

2. **Pipeline Stages**  
   * **OCR Extraction** – Use Gemini to pull scenarios & signals.  
   * **Research** – For each STEEP domain:  
     * Build domain-filtered query.  
     * Fetch up to 8 results via Tavily advanced search.  
   * **Scoring** – Gemini ranks each source (0-5) and annotates rationale.  
   * **Narrative Generation** – Gemini weaves summary, insights, and monitoring guidance.  
   * **Report Assembly** – Render branded PDF with cover, executive summary, citations.

3. **Streaming & Observability**  
   * Server emits JSON events for `ocr`, `research`, `score`, `done`, `error`.  
   * Client log auto-scrolls and colour-codes stages.  

4. **Storage & Retrieval**  
   * Persist final PDF in Supabase Storage.  
   * Provide signed download URL valid for 24 h.  
   * Optionally record submission metadata in Supabase Postgres.

5. **Error Handling**  
   * Gracefully emit `error` event with message; process halts.  
   * Retry Gemini/Tavily once on transient HTTP failures.  
   * Facilitator dashboard surfaces failed `jobId`s.

---


## 7  System Architecture Overview
* **App:** Next .js 14 full-stack (App Router)  
* **AI Services:**  
  * *Google Vertex AI* – Gemini 2.5 (image & text modes).  
  * *Tavily* – Advanced web search.  
* **Storage:** Supabase (Postgres + Storage).  

---
