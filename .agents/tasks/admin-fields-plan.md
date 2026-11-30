# Implementation Plan — AdminClient.tsx Missing Fields

## Design Rules (coder must follow these on every change)

- White cards with `border border-[#1d1e1c14]`. No gradients. No new colours.
- Permitted colours only: `#1f1e1d`, `#666662`, `#757575`, `#0d503f`, `#d44c0c`, `#f9f9f9`, `#ffe51f`.
- Input style: `w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none`
- Label style: `text-xs font-semibold uppercase tracking-wider text-[#757575]`
- Primary button style: `inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] text-white text-sm font-medium`
- Expand/collapse rows: plain `ChevronDown` / `ChevronUp` icon button, no CSS transitions or animations.
- Do NOT remove, rename, or reorder any existing fields, state variables, or functions.

---

## Item 1 — Extend the `Product` interface and `CatalogForm` component

**What to do**

The `Product` interface (line ~115) is missing `year_or_issue` and `external_url`. The catalog API (`route.ts` POST/PUT) already reads and writes both columns, and also reads `subtitle`. Add all three to the interface. Then in `CatalogForm`, add three new inputs inside the existing white card (`bg-white border border-[#1d1e1c14] p-6 space-y-5`), positioned after the existing "Description" textarea and before the existing checkboxes row.

**Exact changes**

1. In the `Product` interface, add:
   ```ts
   year_or_issue?: string;
   external_url?: string;
   ```
   (`subtitle?: string` is already present — confirm and leave it.)

2. In the `CatalogForm` `useState` initialiser (the `initial || { ... }` object), add the two new keys with empty-string defaults:
   ```ts
   year_or_issue: "",
   external_url: "",
   ```

3. In the form JSX, after the `<label>` block for Description and before the checkboxes `<div className="flex flex-wrap gap-5">`, insert:

   ```jsx
   {/* Subtitle */}
   <label className="space-y-1.5 block">
     <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Subtitle</span>
     <input
       type="text"
       value={form.subtitle || ""}
       onChange={(e) => set("subtitle", e.target.value)}
       className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
     />
   </label>

   {/* Year / Issue + External URL side by side */}
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
     <label className="space-y-1.5">
       <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Year / Issue</span>
       <input
         type="text"
         value={form.year_or_issue || ""}
         onChange={(e) => set("year_or_issue", e.target.value)}
         placeholder="e.g. 2024 or October 2026"
         className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
       />
     </label>
     <div className="space-y-1.5">
       <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">External URL</span>
       <input
         type="url"
         value={form.external_url || ""}
         onChange={(e) => set("external_url", e.target.value)}
         placeholder="https://..."
         className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
       />
       <p className="text-[11px] text-[#757575]">Link to external store (optional)</p>
     </div>
   </div>
   ```

**Files**
- `app/locker/AdminClient.tsx`

**Verify**
Run `npm run lint` (which runs `tsc --noEmit`). Zero TypeScript errors. Then navigate to Catalog → Add Item in the browser and confirm the three new fields render inside the white card.

---

## Item 2 — Add `status` field to `JournalFormState` and the Journal edit form

**What to do**

`JournalFormState` interface (line ~1760) lacks `status`. The journal PUT route already maps `body.status → updates.status`, so the API is ready. Add the field to the interface, the blank state, and the editing form UI.

**Exact changes**

1. In `JournalFormState`, add:
   ```ts
   status: "draft" | "published" | "archived";
   ```

2. In `BLANK_JOURNAL`, add:
   ```ts
   status: "draft",
   ```

3. In `openEdit`, spread `a` already copies all keys — no change needed there since the field will be present on the fetched article object.

4. In the editing JSX (`if (editing) return (...)`) inside the white card, add a status `<select>` **after** the `publishedAt` input row (the array map already renders `publishedAt` as the last item in the `(["title","slug","category","readTime","coverImage","publishedAt"] as const).map` block). Add the status block immediately after that map, before the `excerpt` textarea:

   ```jsx
   <div className="block space-y-1.5">
     <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Status</span>
     <select
       value={form.status || "draft"}
       onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as JournalFormState["status"] }))}
       className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none bg-white"
     >
       <option value="draft">Draft</option>
       <option value="published">Published</option>
       <option value="archived">Archived</option>
     </select>
   </div>
   ```

5. The `save` function spreads `form` into `payload` — `status` will be included automatically since it is in `form`. No change to `save` needed.

**Files**
- `app/locker/AdminClient.tsx`

**Verify**
`npm run lint` — zero errors. Open Journal → New Article in the browser and confirm the Status dropdown appears below the Published Date field.

---

## Item 3 — Add `thumbnail`, `sort_order`, and `active` to `WatchFormState` and the Watch edit form

**What to do**

`WatchFormState` (line ~1875) has six fields. The watch PUT route only maps the existing six columns; `thumbnail`, `sort_order`, and `active` are not yet wired. Add them to the interface, the blank state, `openEdit`, and the editing form. Also update the PUT request body so the API receives the new keys — the route will silently ignore unknown fields (the `updates` object is built selectively), so the new fields will round-trip once the route's `[id]/route.ts` is updated.

**Note on API route update (must happen in this same item):** `app/api/admin/ibaskin/watch/[id]/route.ts` PUT handler's `updates` object needs three new lines:

```ts
if (body.thumbnail !== undefined) updates.thumbnail = body.thumbnail;
if (body.sort_order !== undefined) updates.sort_order = Number(body.sort_order);
if (body.active !== undefined) updates.active = Boolean(body.active);
```

Similarly, the POST handler in `app/api/admin/ibaskin/watch/route.ts` needs to include them in the `insert` call:

```ts
thumbnail: body.thumbnail ?? "",
sort_order: body.sort_order ?? 0,
active: body.active !== false,
```

**Exact changes — AdminClient.tsx**

1. `WatchFormState` — add:
   ```ts
   thumbnail: string;
   sort_order: number;
   active: boolean;
   ```

2. `BLANK_WATCH` — add:
   ```ts
   thumbnail: "",
   sort_order: 0,
   active: true,
   ```

3. `openEdit` — extend the `setForm` call to also normalise the new fields from the snake_case API response:
   ```ts
   thumbnail: (v as unknown as { thumbnail?: string }).thumbnail ?? "",
   sort_order: (v as unknown as { sort_order?: number }).sort_order ?? 0,
   active: (v as unknown as { active?: boolean }).active !== false,
   ```

4. In the editing JSX, replace the existing array-map approach (which only handles simple text inputs) with an explicit set of fields. The current array renders five text inputs via `map`. Keep those five exactly as they are, and add the following **after** the Description textarea and **before** the Save button:

   ```jsx
   {/* Thumbnail */}
   <div className="space-y-1.5">
     <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Thumbnail</span>
     <div className="flex gap-2 items-start">
       <input
         type="url"
         value={form.thumbnail}
         onChange={(e) => setForm((p) => ({ ...p, thumbnail: e.target.value }))}
         placeholder="https://..."
         className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
       />
       <AdminUploadButton
         kind="image"
         label="Upload Image"
         onUploaded={(url) => setForm((p) => ({ ...p, thumbnail: url }))}
       />
     </div>
   </div>

   {/* Sort Order */}
   <label className="block space-y-1.5">
     <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Sort Order</span>
     <input
       type="number"
       min={0}
       value={form.sort_order}
       onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
       className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
     />
     <p className="text-[11px] text-[#757575]">Lower number = shown first</p>
   </label>

   {/* Active */}
   <label className="inline-flex items-center gap-2 cursor-pointer">
     <input
       type="checkbox"
       checked={form.active}
       onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
       className="w-4 h-4 accent-[#0d503f]"
     />
     <span className="text-sm font-medium">Active (visible on site)</span>
   </label>
   ```

**Files**
- `app/locker/AdminClient.tsx`
- `app/api/admin/ibaskin/watch/route.ts`
- `app/api/admin/ibaskin/watch/[id]/route.ts`

**Verify**
`npm run lint` — zero errors. Open Watch Media → Add Video in the browser and confirm Thumbnail upload button, Sort Order input, and Active checkbox all render.

---

## Item 4 — Submissions tab: expand/collapse rows + `admin_notes`

**What to do**

The stories table in `SubmissionsTab` currently renders each submission as a plain `<tr>`. Replace the flat-row approach with an expandable row pattern: a primary row with a chevron toggle button, and a secondary collapsible row that shows the full excerpt, full content, and an `admin_notes` textarea with its own Save button that PATCHes to `/api/admin/ibaskin/submissions/${id}`.

**Exact changes**

1. Extend the `Submission` interface (line ~175) to add the fields that come back from the API but are not yet typed:
   ```ts
   excerpt?: string;
   content?: string;
   admin_notes?: string;
   ```

2. Add a `ChevronDown` and `ChevronUp` import from `lucide-react` at the top of the file (add to the existing import block).

3. Inside `SubmissionsTab`, add local state for expanded rows and per-row notes drafts:
   ```ts
   const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
   const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
   const [savingNotes, setSavingNotes] = useState<Record<string, boolean>>({});
   ```

4. Add a `saveNotes` function inside `SubmissionsTab`:
   ```ts
   const saveNotes = async (id: string) => {
     setSavingNotes((p) => ({ ...p, [id]: true }));
     const res = await fetch(`/api/admin/ibaskin/submissions/${id}`, {
       method: "PATCH",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ admin_notes: notesDraft[id] ?? "" }),
     });
     setSavingNotes((p) => ({ ...p, [id]: false }));
     if (res.ok) showToast("Notes saved");
     else showToast("Save failed", "error");
   };
   ```

5. In the stories table `<tbody>`, replace the current single-`<tr>` per submission with this pattern for each submission `s`:

   ```jsx
   <React.Fragment key={s.id}>
     {/* Primary row */}
     <tr className="border-b border-[#1d1e1c14] hover:bg-[#f9f9f9]">
       <td className="px-4 py-3">
         <div className="font-medium">{s.author_name}</div>
         <div className="text-xs text-[#757575]">{s.author_email}</div>
       </td>
       <td className="px-4 py-3 font-medium max-w-[180px] truncate">{s.title}</td>
       <td className="px-4 py-3">
         <select
           value={s.status}
           onChange={(e) => updateStatus("submission", s.id, e.target.value)}
           className="text-xs border border-[#1d1e1c14] px-2 py-1 outline-none bg-white cursor-pointer"
         >
           <option value="new">New</option>
           <option value="reviewed">Reviewed</option>
           <option value="published">Published</option>
           <option value="archived">Archived</option>
         </select>
       </td>
       <td className="px-4 py-3 text-xs text-[#757575]">
         {new Date(s.created_at).toLocaleDateString("en-US")}
       </td>
       <td className="px-4 py-3">
         <div className="flex items-center gap-2">
           <button
             type="button"
             onClick={() => updateStatus("submission", s.id, "archived")}
             className="text-xs text-[#d44c0c] hover:underline cursor-pointer"
           >
             Archive
           </button>
           <button
             type="button"
             onClick={() =>
               setExpandedRows((p) => ({ ...p, [s.id]: !p[s.id] }))
             }
             className="p-1 text-[#757575] hover:text-[#1f1e1d] cursor-pointer"
             title={expandedRows[s.id] ? "Collapse" : "Expand"}
           >
             {expandedRows[s.id] ? (
               <ChevronUp className="w-4 h-4" />
             ) : (
               <ChevronDown className="w-4 h-4" />
             )}
           </button>
         </div>
       </td>
     </tr>
     {/* Expanded detail row */}
     {expandedRows[s.id] && (
       <tr className="border-b border-[#1d1e1c14] bg-[#f9f9f9]">
         <td colSpan={5} className="px-4 py-4 space-y-4">
           {s.excerpt && (
             <div>
               <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Excerpt</p>
               <p className="text-sm text-[#1f1e1d]">{s.excerpt}</p>
             </div>
           )}
           {s.content && (
             <div>
               <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Full Content</p>
               <p className="text-sm text-[#1f1e1d] whitespace-pre-wrap">{s.content}</p>
             </div>
           )}
           <div className="space-y-1.5">
             <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Admin Notes</span>
             <textarea
               rows={3}
               value={
                 notesDraft[s.id] !== undefined
                   ? notesDraft[s.id]
                   : s.admin_notes ?? ""
               }
               onChange={(e) =>
                 setNotesDraft((p) => ({ ...p, [s.id]: e.target.value }))
               }
               className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
             />
             <button
               type="button"
               onClick={() => saveNotes(s.id)}
               disabled={savingNotes[s.id]}
               className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] text-white text-sm font-medium disabled:opacity-60 cursor-pointer"
             >
               {savingNotes[s.id] ? (
                 <Loader2 className="w-4 h-4 animate-spin" />
               ) : (
                 <Save className="w-4 h-4" />
               )}
               Save Notes
             </button>
           </div>
         </td>
       </tr>
     )}
   </React.Fragment>
   ```

   The `key` moves from `<tr key={s.id}>` to `<React.Fragment key={s.id}>`.

**Files**
- `app/locker/AdminClient.tsx`

**Verify**
`npm run lint` — zero errors. Open Submissions → Submit a Story tab, click the chevron on any row, confirm the detail panel expands showing excerpt/content and an Admin Notes textarea with a Save Notes button.

---

## Item 5 — Counseling tab: expandable message, `preferred_time`, `scheduled_at`, `admin_notes`

**What to do**

The counseling table shows a truncated message with no way to see it in full. Replace it with the same expand/collapse pattern. Also surface `preferred_time` when present, and add `scheduled_at` date input and `admin_notes` textarea that both PATCH to `/api/admin/ibaskin/counseling/${id}`.

**Exact changes**

1. Extend the counseling request type inline (the anonymous type in `useState<Array<{ ... }>>`) to add the missing fields:
   ```ts
   preferred_time?: string;
   scheduled_at?: string;
   admin_notes?: string;
   ```

2. Add local state inside `SubmissionsTab` for counseling expand/collapse and in-progress edits (add alongside the submission states from Item 4):
   ```ts
   const [expandedCounseling, setExpandedCounseling] = useState<Record<string, boolean>>({});
   const [counselingDraft, setCounselingDraft] = useState<Record<string, { scheduled_at?: string; admin_notes?: string }>>({});
   const [savingCounseling, setSavingCounseling] = useState<Record<string, boolean>>({});
   ```

3. Add a `saveCounseling` function inside `SubmissionsTab`:
   ```ts
   const saveCounseling = async (id: string) => {
     setSavingCounseling((p) => ({ ...p, [id]: true }));
     const draft = counselingDraft[id] ?? {};
     const res = await fetch(`/api/admin/ibaskin/counseling/${id}`, {
       method: "PATCH",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         scheduled_at: draft.scheduled_at,
         admin_notes: draft.admin_notes ?? "",
       }),
     });
     setSavingCounseling((p) => ({ ...p, [id]: false }));
     if (res.ok) showToast("Counseling updated");
     else showToast("Save failed", "error");
   };
   ```

   **Also update `app/api/admin/ibaskin/counseling/[id]/route.ts`** PATCH handler — the `update` call must also include `scheduled_at`:
   ```ts
   scheduled_at: body.scheduled_at ?? undefined,
   ```
   Add this line next to the existing `admin_notes` line.

4. In the counseling `<tbody>`, replace each single `<tr>` with a `React.Fragment` following the same pattern as Item 4:

   ```jsx
   <React.Fragment key={r.id}>
     {/* Primary row */}
     <tr className="border-b border-[#1d1e1c14] hover:bg-[#f9f9f9]">
       <td className="px-4 py-3">
         <div className="font-medium">{r.requester_name}</div>
         <div className="text-xs text-[#757575]">{r.requester_email}</div>
       </td>
       <td className="px-4 py-3 text-xs text-[#666662] max-w-[220px] truncate">{r.message}</td>
       <td className="px-4 py-3">
         <select
           value={r.status}
           onChange={(e) => updateStatus("counseling", r.id, e.target.value)}
           className="text-xs border border-[#1d1e1c14] px-2 py-1 outline-none bg-white cursor-pointer"
         >
           <option value="pending">Pending</option>
           <option value="scheduled">Scheduled</option>
           <option value="completed">Completed</option>
           <option value="archived">Archived</option>
         </select>
       </td>
       <td className="px-4 py-3 text-xs text-[#757575]">
         {new Date(r.created_at).toLocaleDateString("en-US")}
       </td>
       <td className="px-4 py-3">
         <button
           type="button"
           onClick={() =>
             setExpandedCounseling((p) => ({ ...p, [r.id]: !p[r.id] }))
           }
           className="p-1 text-[#757575] hover:text-[#1f1e1d] cursor-pointer"
           title={expandedCounseling[r.id] ? "Collapse" : "Expand"}
         >
           {expandedCounseling[r.id] ? (
             <ChevronUp className="w-4 h-4" />
           ) : (
             <ChevronDown className="w-4 h-4" />
           )}
         </button>
       </td>
     </tr>
     {/* Expanded detail row */}
     {expandedCounseling[r.id] && (
       <tr className="border-b border-[#1d1e1c14] bg-[#f9f9f9]">
         <td colSpan={5} className="px-4 py-4 space-y-4">
           <div>
             <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Full Message</p>
             <p className="text-sm text-[#1f1e1d] whitespace-pre-wrap">{r.message}</p>
           </div>
           {r.preferred_time && (
             <div>
               <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">Preferred Time</p>
               <p className="text-sm text-[#1f1e1d]">{r.preferred_time}</p>
             </div>
           )}
           <label className="block space-y-1.5">
             <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Scheduled At</span>
             <input
               type="date"
               value={
                 counselingDraft[r.id]?.scheduled_at !== undefined
                   ? counselingDraft[r.id].scheduled_at
                   : r.scheduled_at ?? ""
               }
               onChange={(e) =>
                 setCounselingDraft((p) => ({
                   ...p,
                   [r.id]: { ...p[r.id], scheduled_at: e.target.value },
                 }))
               }
               className="w-full max-w-xs px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
             />
           </label>
           <div className="space-y-1.5">
             <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">Admin Notes</span>
             <textarea
               rows={3}
               value={
                 counselingDraft[r.id]?.admin_notes !== undefined
                   ? counselingDraft[r.id].admin_notes
                   : r.admin_notes ?? ""
               }
               onChange={(e) =>
                 setCounselingDraft((p) => ({
                   ...p,
                   [r.id]: { ...p[r.id], admin_notes: e.target.value },
                 }))
               }
               className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
             />
             <button
               type="button"
               onClick={() => saveCounseling(r.id)}
               disabled={savingCounseling[r.id]}
               className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] text-white text-sm font-medium disabled:opacity-60 cursor-pointer"
             >
               {savingCounseling[r.id] ? (
                 <Loader2 className="w-4 h-4 animate-spin" />
               ) : (
                 <Save className="w-4 h-4" />
               )}
               Save
             </button>
           </div>
         </td>
       </tr>
     )}
   </React.Fragment>
   ```

   The counseling table also needs an extra `<th>` column for the chevron button — add a blank `<th>` as the fifth header cell so the colspan matches:
   ```jsx
   <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#757575]"></th>
   ```

**Files**
- `app/locker/AdminClient.tsx`
- `app/api/admin/ibaskin/counseling/[id]/route.ts`

**Verify**
`npm run lint` — zero errors. Open Submissions → Listening Ear, click the chevron, confirm the full message, Preferred Time (when present), Scheduled At date picker, and Admin Notes textarea appear in the expanded row.

---

## Item 6 — Settings tab: Newsletter Subscribers section

**What to do**

`SettingsTab` currently has one white card for site settings. Add a second white card below it titled "Newsletter Subscribers" that fetches from `GET /api/newsletter`, shows a table of `email` and `created_at`, displays the subscriber count in the heading, and has a refresh button. The route returns a plain array (not wrapped in a key) on success.

**Exact changes**

1. Inside `SettingsTab`, add subscriber state:
   ```ts
   const [subscribers, setSubscribers] = useState<Array<{ email: string; created_at: string }>>([]);
   const [subLoading, setSubLoading] = useState(true);

   const fetchSubscribers = useCallback(async () => {
     setSubLoading(true);
     try {
       const res = await fetch("/api/newsletter");
       const data = await res.json();
       setSubscribers(Array.isArray(data) ? data : []);
     } catch {
       showToast("Could not load subscribers", "error");
     } finally {
       setSubLoading(false);
     }
   }, [showToast]);

   useEffect(() => { fetchSubscribers(); }, [fetchSubscribers]);
   ```

   Import `useCallback` is already imported at the top of the file.

2. In the JSX, after the closing `</div>` of the first white card (the one containing "Site Settings"), add:

   ```jsx
   <div className="bg-white border border-[#1d1e1c14] p-6 space-y-4">
     <div className="flex items-center justify-between">
       <h2 className="font-display text-lg font-semibold">
         Newsletter Subscribers
         {!subLoading && (
           <span className="ml-2 text-sm font-normal text-[#666662]">
             ({subscribers.length})
           </span>
         )}
       </h2>
       <button
         type="button"
         onClick={fetchSubscribers}
         disabled={subLoading}
         className="p-2 text-[#666662] hover:text-[#0d503f] border border-[#1d1e1c14] disabled:opacity-50 cursor-pointer"
         title="Refresh"
       >
         <RefreshCw className="w-4 h-4" />
       </button>
     </div>

     {subLoading ? (
       <div className="flex items-center justify-center py-8">
         <Loader2 className="w-5 h-5 text-[#0d503f] animate-spin" />
       </div>
     ) : subscribers.length === 0 ? (
       <p className="text-sm text-[#757575] py-4 text-center">No subscribers yet.</p>
     ) : (
       <div className="overflow-auto">
         <table className="w-full text-sm">
           <thead>
             <tr className="border-b border-[#1d1e1c14] text-left">
               <th className="pb-2 text-xs font-semibold uppercase tracking-wider text-[#757575]">Email</th>
               <th className="pb-2 text-xs font-semibold uppercase tracking-wider text-[#757575]">Subscribed</th>
             </tr>
           </thead>
           <tbody>
             {subscribers.map((sub) => (
               <tr key={sub.email} className="border-b border-[#1d1e1c14] last:border-0">
                 <td className="py-2.5 text-sm text-[#1f1e1d]">{sub.email}</td>
                 <td className="py-2.5 text-xs text-[#757575]">
                   {new Date(sub.created_at).toLocaleDateString("en-US")}
                 </td>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     )}
   </div>
   ```

   `RefreshCw` and `Loader2` are already imported.

**Files**
- `app/locker/AdminClient.tsx`

**Verify**
`npm run lint` — zero errors. Open Settings tab, confirm the Newsletter Subscribers card appears below Site Settings with a subscriber count in the heading and a working Refresh button.

---

## Execution order

Items are independent of each other (all edits are within `AdminClient.tsx` or their paired API routes), but must be applied sequentially to avoid merge conflicts within the same file. Recommended order: 1 → 2 → 3 → 4 → 5 → 6. Run `npm run lint` after each item to catch type errors early.
