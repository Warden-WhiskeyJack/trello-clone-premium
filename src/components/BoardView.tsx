"use client";

import { useState } from "react";
import useStore, { Board, List, Card } from "@/store/useStore";
import { DndContext, closestCenter, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, Calendar, Table, Layout } from "lucide-react";

function SortableList({ list, boardId }: { list: List; boardId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: list.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const addCard = useStore((s) => s.addCard);
  const [newCard, setNewCard] = useState("");

  return (
    <div ref={setNodeRef} style={style} className="bg-gray-100 rounded-lg p-3 w-72 shrink-0">
      <div {...attributes} {...listeners} className="font-semibold mb-2 cursor-move">{list.title}</div>
      <SortableContext items={list.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        {list.cards.map((card) => (
          <SortableCard key={card.id} card={card} listId={list.id} boardId={boardId} />
        ))}
      </SortableContext>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (newCard.trim()) {
            addCard(boardId, list.id, newCard.trim());
            setNewCard("");
          }
        }}
        className="mt-2"
      >
        <input
          value={newCard}
          onChange={(e) => setNewCard(e.target.value)}
          placeholder="Add a card..."
          className="w-full px-2 py-1 text-sm border rounded"
        />
      </form>
    </div>
  );
}

function SortableCard({ card, listId, boardId }: { card: Card; listId: string; boardId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: card.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const updateCard = useStore((s) => s.updateCard);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white p-3 mb-2 rounded shadow cursor-pointer hover:shadow-md"
      onClick={() => {
        const newTitle = prompt("Edit title", card.title);
        if (newTitle) updateCard(boardId, listId, card.id, { title: newTitle });
      }}
    >
      <div className="font-medium">{card.title}</div>
      {card.dueDate && <div className="text-xs text-red-500 mt-1">Due: {card.dueDate}</div>}
    </div>
  );
}

export default function BoardView() {
  const { boards, currentBoardId, setCurrentBoard, createBoard, addList, logout, user } = useStore();
  const board = boards.find((b) => b.id === currentBoardId);
  const [view, setView] = useState<"board" | "calendar" | "table">("board");
  const [newList, setNewList] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || !board) return;
    // Simplified move logic - in full would distinguish list vs card
    console.log("Drag end", active.id, over.id);
  };

  if (!board) {
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Boards</h1>
          <button onClick={logout} className="text-sm text-gray-600">Logout ({user})</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {boards.map((b) => (
            <button
              key={b.id}
              onClick={() => setCurrentBoard(b.id)}
              className="bg-blue-600 text-white p-6 rounded-lg text-left hover:bg-blue-700"
            >
              {b.title}
            </button>
          ))}
          <button
            onClick={() => {
              const title = prompt("Board title");
              if (title) createBoard(title);
            }}
            className="border-2 border-dashed border-gray-300 p-6 rounded-lg text-gray-500 hover:border-gray-400"
          >
            + Create Board
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button onClick={() => setCurrentBoard("")} className="text-blue-600">← Boards</button>
          <h1 className="text-xl font-bold">{board.title}</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView("board")} className={`p-2 rounded ${view === "board" ? "bg-blue-100" : ""}`} title="Board"><Layout size={18} /></button>
          <button onClick={() => setView("calendar")} className={`p-2 rounded ${view === "calendar" ? "bg-blue-100" : ""}`} title="Calendar"><Calendar size={18} /></button>
          <button onClick={() => setView("table")} className={`p-2 rounded ${view === "table" ? "bg-blue-100" : ""}`} title="Table"><Table size={18} /></button>
          <button onClick={logout} className="text-sm ml-4">Logout</button>
        </div>
      </header>

      {view === "board" && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 p-4 overflow-x-auto">
            <SortableContext items={board.lists.map((l) => l.id)} strategy={horizontalListSortingStrategy}>
              {board.lists.map((list) => (
                <SortableList key={list.id} list={list} boardId={board.id} />
              ))}
            </SortableContext>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newList.trim()) {
                  addList(board.id, newList.trim());
                  setNewList("");
                }
              }}
              className="w-72 shrink-0"
            >
              <input
                value={newList}
                onChange={(e) => setNewList(e.target.value)}
                placeholder="Add a list..."
                className="w-full px-3 py-2 border rounded bg-white"
              />
            </form>
          </div>
        </DndContext>
      )}

      {view === "calendar" && (
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Calendar View (Premium)</h2>
          <p className="text-gray-600">Cards with due dates appear here. Full calendar coming soon.</p>
          <div className="grid grid-cols-7 gap-2 mt-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="text-center font-medium text-sm">{d}</div>
            ))}
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="border h-20 p-1 text-xs bg-white rounded">
                {i + 1}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "table" && (
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Table View (Premium)</h2>
          <table className="w-full bg-white rounded shadow">
            <thead>
              <tr className="border-b">
                <th className="p-3 text-left">Card</th>
                <th className="p-3 text-left">List</th>
                <th className="p-3 text-left">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {board.lists.flatMap((l) =>
                l.cards.map((c) => (
                  <tr key={c.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{c.title}</td>
                    <td className="p-3">{l.title}</td>
                    <td className="p-3">{c.dueDate || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}