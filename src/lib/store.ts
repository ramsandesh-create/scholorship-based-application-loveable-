import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Profile {
  name: string;
  email: string;
  phone: string;
  level: string;
  course: string;
  college: string;
  category: string;
  income: number;
  marks: number;
  achievements: string;
  goal: string;
}

export interface DocRecord {
  name: string;
  type: string;
  text: string;
}

export interface ApplicationRecord {
  applicationId: string;
  scholarship: string;
  student: string;
  reference: string;
  status: string;
  notes: string;
  date: string;
}

interface AppState {
  profile: Profile | null;
  selectedId: string | null;
  documents: DocRecord[];
  draft: string;
  draftApproved: boolean;
  translatedDraft: string;
  applications: ApplicationRecord[];
  saveProfile: (p: Profile) => void;
  selectScholarship: (id: string | null) => void;
  addDocuments: (docs: DocRecord[]) => void;
  setDraft: (d: string) => void;
  setTranslatedDraft: (d: string) => void;
  setDraftApproved: (v: boolean) => void;
  addApplication: (r: ApplicationRecord) => void;
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      profile: null,
      selectedId: null,
      documents: [],
      draft: "",
      draftApproved: false,
      translatedDraft: "",
      applications: [],
      saveProfile: (p) => set({ profile: p }),
      selectScholarship: (id) =>
        set({
          selectedId: id,
          draft: "",
          translatedDraft: "",
          draftApproved: false,
        }),
      addDocuments: (docs) =>
        set((s) => ({
          documents: [
            ...s.documents.filter((d) => !docs.some((n) => n.name === d.name)),
            ...docs,
          ],
        })),
      setDraft: (draft) => set({ draft }),
      setTranslatedDraft: (translatedDraft) => set({ translatedDraft }),
      setDraftApproved: (draftApproved) => set({ draftApproved }),
      addApplication: (r) =>
        set((s) => ({ applications: [...s.applications, r] })),
    }),
    { name: "scholarmate-state" }
  )
);

export const emptyProfile: Profile = {
  name: "",
  email: "",
  phone: "",
  level: "Undergraduate",
  course: "",
  college: "",
  category: "General",
  income: 0,
  marks: 0,
  achievements: "",
  goal: "",
};
