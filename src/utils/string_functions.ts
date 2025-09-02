export function replace_double_quotes(str: string) {
  return str.replace(/"([^"]+)"/g, function (_, $1) {
    return "'" + $1 + "'";
  });
}
