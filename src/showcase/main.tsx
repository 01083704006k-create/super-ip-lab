import {Compare} from './Compare';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { setShowcaseAssetBase } from '../cinema/vault';
import './showcase.css';

setShowcaseAssetBase(import.meta.env.BASE_URL);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {location.search.includes('compare')?<Compare/>:<App/>}
  </React.StrictMode>
);
