"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Label = { id: string; name: string; color: string };
export type ChecklistItem = { id: string; text: string; done: boolean };
export type Card = {
  id: string;
  title: string;
  description?: string;
  labels: string[];
  dueDate?: string;
  checklist: ChecklistItem[];
  members: string[];
};
export type List = { id: string; title: string; cards: Card[] };
export type Board = { id: string; title: string; lists: List[]; background?: string };

type State = {
  user: string | null;
  boards: Board[];
  currentBoardId: string | null;
  login: (username: string) => void;
  logout: () => void;
  createBoard: (title: string) => void;
  setCurrentBoard: (id: string) => void;
  addList: (boardId: string, title: string) => void;
  addCard: (boardId: string, listId: string, title: string) => void;
  updateCard: (boardId: string, listId: string, cardId: string, updates: Partial<Card>) => void;
  moveCard: (boardId: string, fromListId: string, toListId: string, cardId: string, newIndex: number) => void;
  moveList: (boardId: string, listId: string, newIndex: number) => void;
};

const useStore = create<State>()(
  persist(
    (set, get) => ({
      user: null,
      boards: [],
      currentBoardId: null,
      login: (username) => set({ user: username }),
      logout: () => set({ user: null, currentBoardId: null }),
      createBoard: (title) => {
        const id = crypto.randomUUID();
        const newBoard: Board = {
          id,
          title,
          lists: [
            { id: crypto.randomUUID(), title: "To Do", cards: [] },
            { id: crypto.randomUUID(), title: "Doing", cards: [] },
            { id: crypto.randomUUID(), title: "Done", cards: [] },
          ],
        };
        set((s) => ({ boards: [...s.boards, newBoard], currentBoardId: id }));
      },
      setCurrentBoard: (id) => set({ currentBoardId: id }),
      addList: (boardId, title) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? { ...b, lists: [...b.lists, { id: crypto.randomUUID(), title, cards: [] }] }
              : b
          ),
        })),
      addCard: (boardId, listId, title) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  lists: b.lists.map((l) =>
                    l.id === listId
                      ? {
                          ...l,
                          cards: [
                            ...l.cards,
                            { id: crypto.randomUUID(), title, labels: [], checklist: [], members: [] },
                          ],
                        }
                      : l
                  ),
                }
              : b
          ),
        })),
      updateCard: (boardId, listId, cardId, updates) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  lists: b.lists.map((l) =>
                    l.id === listId
                      ? {
                          ...l,
                          cards: l.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c)),
                        }
                      : l
                  ),
                }
              : b
          ),
        })),
      moveCard: (boardId, fromListId, toListId, cardId, newIndex) =>
        set((s) => {
          const boards = s.boards.map((b) => {
            if (b.id !== boardId) return b;
            const lists = b.lists.map((l) => ({ ...l, cards: [...l.cards] }));
            const fromList = lists.find((l) => l.id === fromListId);
            const toList = lists.find((l) => l.id === toListId);
            if (!fromList || !toList) return b;
            const cardIndex = fromList.cards.findIndex((c) => c.id === cardId);
            if (cardIndex === -1) return b;
            const [card] = fromList.cards.splice(cardIndex, 1);
            toList.cards.splice(newIndex, 0, card);
            return { ...b, lists };
          });
          return { boards };
        }),
      moveList: (boardId, listId, newIndex) =>
        set((s) => ({
          boards: s.boards.map((b) => {
            if (b.id !== boardId) return b;
            const lists = [...b.lists];
            const idx = lists.findIndex((l) => l.id === listId);
            if (idx === -1) return b;
            const [list] = lists.splice(idx, 1);
            lists.splice(newIndex, 0, list);
            return { ...b, lists };
          }),
        })),
    }),
    { name: "trello-clone-storage" }
  )
);

export default useStore;