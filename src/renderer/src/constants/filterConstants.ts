import { MinimapColor, MinimapShape, EffectColor } from '../Store/useStore';

export const ICON_COLOR_TRANSLATIONS: Record<MinimapColor, string> = {
  Red: 'Червона', Green: 'Зелена', Blue: 'Синя', Brown: 'Коричнева',
  White: 'Біла', Yellow: 'Жовта', Cyan: 'Блакитна', Grey: 'Сіра',
  Orange: 'Помаранчева', Pink: 'Рожева', Purple: 'Фіолетова'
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
  UpsideDownDrop: 'Перевернута крапля'
};

export const MINIMAP_COLORS: MinimapColor[] = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'];
export const MINIMAP_SHAPES: MinimapShape[] = ['Circle', 'Diamond', 'Hexagon', 'Square', 'Star', 'Triangle', 'Cross', 'Moon', 'Raindrop', 'Kite', 'Pentagon', 'UpsideDownDrop'];
export const EFFECT_COLORS: EffectColor[] = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'];