'use client';
import { useState } from 'react';
import SelectScreen from './SelectScreen';
import GameScreen from './GameScreen';

export default function Game() {
  const [group, setGroup] = useState(null);
  return group
    ? <GameScreen group={group} onBack={() => setGroup(null)} />
    : <SelectScreen onSelect={setGroup} />;
}
