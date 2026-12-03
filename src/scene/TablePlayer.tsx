import { ComponentProps } from 'react';
import { Character } from './props/Character';

type CharacterLook = Omit<ComponentProps<typeof Character>, 'motion' | 'seated' | 'position' | 'rotation'>;

export interface TablePlayerProps {
  index: number;
  seat: [number, number];
  seatRotation: number;
  look: Partial<CharacterLook> & { shirtColor: string; pantsColor: string; hairColor: string; skinColor: string };
  bobOffset: number;
}

/** A D&D player seated at the dining table (no wandering — stays calmly at the table). */
export function TablePlayer({ seat, seatRotation, look, bobOffset }: TablePlayerProps) {
  return (
    <group position={[seat[0], 0, seat[1]]} rotation={[0, seatRotation, 0]}>
      <Character {...look} seated bobOffset={bobOffset} />
    </group>
  );
}
