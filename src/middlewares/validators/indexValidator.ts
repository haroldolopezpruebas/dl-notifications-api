export class IndexValidator {
  
  // Expresión regular que solo permite letras minúsculas, números, guiones y subrayados.
  private static readonly indexNameRegex = /^[a-z0-9_-]+$/;

  /**
   * Valida el nombre del índice de Elasticsearch.
   * @param index - El nombre del índice a validar.
   * @returns `true` si el índice es válido, `false` en caso contrario.
   */
  public static isValidIndexName(index: string): boolean {
    return (
      index.length <= 255 &&                // Máximo 255 caracteres
      IndexValidator.indexNameRegex.test(index) && // Solo caracteres válidos
      !index.startsWith('-')                // No puede comenzar con un guion
    );
  }
}