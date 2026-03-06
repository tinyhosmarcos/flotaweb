
export function isNull (data) {
    return data === null;
}

export function isNullUndefined (data) {
    return data === undefined;
}

export function isNullBlankUndefined (data) {
    return data === null || data === undefined || data === '';
}

export function isNullBlank (data) {
    return data == null || data === '';
}

export function isObject (val) {
  if (val === null) {
    return false
  }
  return ((typeof val === 'function') || (typeof val === 'object'))
}