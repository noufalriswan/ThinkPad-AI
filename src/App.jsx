import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import Flashcard from './Flashcard';

export default function App() {
  return (
    <>
      <Flashcard />
      <Analytics />
    </>
  );
}