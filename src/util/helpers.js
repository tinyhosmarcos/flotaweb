import axios from 'axios'
import moment from "moment";

export function setAuthorization (token) {
  axios.defaults.headers.common.Authorization = 'Token ' + token
  // axios.defaults.headers.common['Access-Control-Allow-Origin'] = '*'
  axios.defaults.xsrfCookieName = 'csrftoken'
  axios.defaults.xsrfHeaderName = 'X-CSRFTOKEN'
}

export function getLocalUserHelper () {
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  return JSON.parse(userStr)
}
  
export function genera_caracter (tipoCaracter) {
  let listaCaracteres = '$+=?@_23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz'
  let caracterGenerado = ''
  let valorInferior = 0
  let valorSuperior = 0

  switch (tipoCaracter) {
    case 'minúscula':
      valorInferior = 38
      valorSuperior = 61
      break
    case 'mayúscula':
      valorInferior = 14
      valorSuperior = 37
      break
    case 'número':
      valorInferior = 6
      valorSuperior = 13
      break
    case 'símbolo':
      valorInferior = 0
      valorSuperior = 5
      break
    case 'aleatorio':
      valorInferior = 0
      valorSuperior = 61
  }
  caracterGenerado = listaCaracteres.charAt(genera_random(valorInferior, valorSuperior))
  return caracterGenerado
}

export function genera_random (iNumberInf, iNumberSup) {
  return Math.floor(Math.random() * (iNumberSup - iNumberInf + 1) + iNumberInf)
}

export function getThemeColors () {
  return ['rgba(0, 143, 251, 0.85)', 'rgba(0, 227, 150, 0.85)',  'rgba(255, 69, 96, 0.85)',
    'rgba(254, 176, 25, 0.85)', 'rgb(119,93,208)', 'rgb(3,169,244)','rgb(19,216,170)',
  'rgba(255, 152, 0, 0.85)', 'rgba(84, 110, 122, 0.85)', 'rgba(199, 244, 100, 0.85)', 'rgba(43, 144, 143, 0.85)',
  'rgba(250, 68, 67, 0.85)', 'rgba(248, 102, 36, 0.85)', 'rgba(90, 42, 39, 0.85)']
}

export function createURL (title, data, type){
  const downloadUrl = window.URL.createObjectURL(new Blob([data]));
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.setAttribute(
      "download",
      `${title}_${moment()}.${type}`
  );
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function formatNumber (n) {
  return n.toFixed(2).replace(/(\d)(?=(\d{3})+\.)/g, '$1,');
}

export function arraySum (array) {
  let su = 0;
  for (let i = 0; i< array.length; i++ ){
    su = su + array[i]
  }
  return su;
}