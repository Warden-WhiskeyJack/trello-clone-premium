"use client";

import useStore from "@/store/useStore";
import BoardView from "@/components/BoardView";
import Login from "@/components/Login";

export default function Home() {
  const { user } = useStore();

  if (!user) return <Login />;

  return <BoardView />;
}