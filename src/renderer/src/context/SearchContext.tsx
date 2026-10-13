import React, { createContext, useContext } from 'react';

export const SearchContext = createContext<string>('');

export const useSearchQuery = () => useContext(SearchContext);