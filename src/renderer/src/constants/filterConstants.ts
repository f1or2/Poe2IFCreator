import { MinimapColor, MinimapShape, EffectColor } from '../Store/useStore';

export const ICON_COLOR_TRANSLATIONS: Record<MinimapColor, string> = {
  Red: 'Червоний', Green: 'Зелений', Blue: 'Синій', Brown: 'Коричневий',
  White: 'Білий', Yellow: 'Жовтий', Cyan: 'Блакитний', Grey: 'Сірий',
  Orange: 'Помаранчевий', Pink: 'Рожевий', Purple: 'Фіолетовий'
};

export const EFFECT_COLOR_TRANSLATIONS: Record<EffectColor, string> = {
  Red: 'Червоний', Green: 'Зелений', Blue: 'Синій', Brown: 'Коричневий',
  White: 'Білий', Yellow: 'Жовтий', Cyan: 'Блакитний', Grey: 'Сірий',
  Orange: 'Помаранчевий', Pink: 'Рожевий', Purple: 'Фіолетовий'
};

export const SHAPE_TRANSLATIONS: Record<MinimapShape, string> = {
  Circle: 'Коло', Diamond: 'Ромб', Hexagon: 'Шестикутник', Square: 'Квадрат',
  Star: 'Зірка', Triangle: 'Трикутник', Cross: 'Хрест', Moon: 'Місяць',
  Raindrop: 'Крапля', Kite: 'Повітряний змій', Pentagon: 'П’ятикутник',
  UpsideDownHouse: 'Перевернутий будинок'
};

export const MINIMAP_COLORS: MinimapColor[] = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'];
export const MINIMAP_SHAPES: MinimapShape[] = ['Circle', 'Diamond', 'Hexagon', 'Square', 'Star', 'Triangle', 'Cross', 'Moon', 'Raindrop', 'Kite', 'Pentagon', 'UpsideDownHouse'];
export const EFFECT_COLORS: EffectColor[] = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'];

// Індекси колонок на спрайті (зліва направо 0..10)
export const MINIMAP_COLOR_INDEX: Record<MinimapColor, number> = {
  Blue: 0,
  Green: 1,
  Brown: 2,
  Red: 3,
  White: 4,
  Yellow: 5,
  Cyan: 6,
  Grey: 7,
  Orange: 8,
  Pink: 9,
  Purple: 10
};

// Індекси рядків на спрайті (зверху вниз 0..11)
export const MINIMAP_SHAPE_INDEX: Record<MinimapShape, number> = {
  Circle: 0,
  Diamond: 1,
  Hexagon: 2,
  Square: 3,
  Star: 4,
  Triangle: 5,
  Cross: 6,
  Moon: 7,
  Raindrop: 8,
  Kite: 9,
  Pentagon: 10,
  UpsideDownHouse: 11
};