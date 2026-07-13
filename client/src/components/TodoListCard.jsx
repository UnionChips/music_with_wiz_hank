import React, { useCallback, useEffect, useState } from "react";
import { AddItemForm } from "./AddNewItemForm"; // Points to the correct inner function name!
import { ItemDisplay } from "./ItemDisplay";

export function SignupListCard() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    fetch('/api/signups')
      .then((r) => r.json())
      .then((setItems));
  }, []);

  const onItemNew = useCallback((newItem) => {
    setItems([...items, newItem]);
  }, [items]);

  const onItemRemoval = useCallback((item) => {
    const index = items.findIndex((i) => i.id === item.id);
    setItems([...items.slice(0, index), ...items.slice(index + 1)]);
  }, [items]);

  if (items === null) return 'Loading...';

  return (
    <>
      <AddItemForm onNewItem={onItemNew} />
      {items.length === 0 && <p className="text-center">No sign-ups yet! Add one above!</p>}
      {items.map((item) => (
        <ItemDisplay key={item.id} item={item} onItemRemoval={onItemRemoval} />
      ))}
    </>
  );
}