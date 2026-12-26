# Proteção das branches

As regras ficam em **Settings** > **Rules** > **Rulesets**. Só quem é Owner da organização pode alterá-las.

```
sua branch ──► develop ──► main (produção)
```

| Regra                     | `develop`                                           | `main`                   |
| ------------------------- | --------------------------------------------------- | ------------------------ |
| Para que serve            | Desenvolvimento, branch padrão                      | Produção                 |
| Recebe PRs de             | Qualquer branch                                     | Só da `develop`          |
| Aprovações                | 1                                                   | 2                        |
| Tipo de merge             | Squash                                              | Merge commit             |
| Verificações obrigatórias | Lint, Testes, Build, Auditoria de Segurança, Vercel | As mesmas e Origem do PR |
| Conversas resolvidas      | Sim                                                 | Sim                      |
| Push direto, force push   | Bloqueados                                          | Bloqueados               |

- Uma mudança no código depois da aprovação exige nova aprovação.
- Owners podem dispensar as regras. Use isso só em emergências.
- A branch do PR é apagada sozinha depois do merge.

**Não use squash na `main`.** As duas branches ficariam com históricos diferentes, e os próximos PRs teriam conflitos.
