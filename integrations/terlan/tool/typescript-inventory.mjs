import path from "node:path";
import ts from "typescript";

export function publicNamespaceTypes(sourcePath) {
  const program = ts.createProgram([sourcePath], {
    noEmit: true,
    strictNullChecks: true,
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ["lib.esnext.d.ts", "lib.dom.d.ts"],
    types: [],
  });
  const errors = ts
    .getPreEmitDiagnostics(program)
    .filter((item) => item.category === ts.DiagnosticCategory.Error);
  if (errors.length) {
    throw new Error(
      ts.formatDiagnostics(errors, {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => path.dirname(sourcePath),
        getNewLine: () => "\n",
      }),
    );
  }

  const source = program.getSourceFile(sourcePath);
  const checker = program.getTypeChecker();
  const declarations = source.statements
    .filter(
      (node) =>
        ts.isModuleDeclaration(node) &&
        node.flags & ts.NodeFlags.GlobalAugmentation &&
        ts.isModuleBlock(node.body),
    )
    .flatMap((node) => [...node.body.statements]);
  const namespace = declarations.find(
    (node) =>
      ts.isModuleDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === "ng",
  );
  const symbol = namespace && checker.getSymbolAtLocation(namespace.name);
  if (!symbol) throw new Error(`${sourcePath} has no public ng namespace`);

  function isPublic(declaration) {
    return (
      !program.isSourceFileDefaultLibrary(declaration.getSourceFile()) &&
      !(
        ts.getCombinedModifierFlags(declaration) &
        (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)
      ) &&
      !ts.isPrivateIdentifier(declaration.name ?? declaration)
    );
  }

  function signatureDeclarations(type, kind) {
    const variants = type.isUnion() ? type.types : [type];
    const declarations = variants.flatMap((variant) =>
      checker
        .getSignaturesOfType(variant, kind)
        .map((signature) => signature.getDeclaration()),
    );
    return [...new Set(
      declarations.filter(
        (declaration) => declaration && isPublic(declaration),
      ),
    )];
  }

  function literalStringOverloads(signatures) {
    return signatures.flatMap((signature) => {
      if (signature.typeParameters?.length || signature.parameters?.length !== 1) return [];
      const [parameter] = signature.parameters;
      if (parameter.dotDotDotToken || !parameter.type ||
          !ts.isLiteralTypeNode(parameter.type) ||
          !ts.isStringLiteral(parameter.type.literal)) {
        return [];
      }
      return [{ key: parameter.type.literal.text, optional: Boolean(parameter.questionToken) }];
    });
  }

  function mappedProperty(type, name) {
    if (!checker.getPropertyOfType(type, name)) return false;
    if (type.isUnionOrIntersection()) {
      return type.types.some((variant) => mappedProperty(variant, name));
    }
    return (
      Boolean(type.objectFlags & ts.ObjectFlags.Mapped) &&
      (type.getSymbol()?.declarations?.some(isPublic) ||
        type.aliasTypeArguments?.some((argument) =>
          mappedProperty(argument, name),
        ))
    );
  }

  function publicIndex(type, index, name) {
    if (index.declaration) return isPublic(index.declaration);
    if (type.isUnionOrIntersection()) {
      return type.types.some((variant) =>
        checker
          .getIndexInfosOfType(variant)
          .some(
            (candidate) =>
              checker.typeToString(candidate.keyType) === name &&
              publicIndex(variant, candidate, name),
          ),
      );
    }
    return (
      !checker.isArrayType(type) &&
      !checker.isTupleType(type) &&
      !(type.flags & ts.TypeFlags.StringLike)
    );
  }

  function membersOf(type) {
    const members = [];
    for (const [name, kind, signatureKind] of [
      ["call", "call", ts.SignatureKind.Call],
      ["new", "construct", ts.SignatureKind.Construct],
    ]) {
      const signatures = signatureDeclarations(type, signatureKind).length;
      if (signatures) {
        const requiresNarrowing =
          type.isUnion() && checker.getSignaturesOfType(type, signatureKind).length === 0;
        members.push({ name, kind, signatures, ...(requiresNarrowing && { requiresNarrowing }) });
      }
    }
    for (const index of checker.getIndexInfosOfType(type)) {
      const key = checker.typeToString(index.keyType);
      if (publicIndex(type, index, key)) {
        members.push({
          name: `[${key}]`,
          kind: "index",
          readonly: index.isReadonly,
        });
      }
    }
    for (const property of checker.getPropertiesOfType(type)) {
      const declaration = property.declarations?.find(isPublic);
      if (!declaration && !mappedProperty(type, property.name)) continue;
      const name =
        property.name.startsWith("__@") &&
        declaration?.name &&
        ts.isComputedPropertyName(declaration.name)
          ? declaration.name.getText()
          : property.name;
      const method =
        declaration &&
        (ts.isMethodDeclaration(declaration) ||
          ts.isMethodSignature(declaration));
      const member = { name, kind: method ? "method" : "property" };
      if (method) {
        const propertyType = checker.getTypeOfSymbolAtLocation(
          property,
          declaration,
        );
        const signatures = signatureDeclarations(propertyType, ts.SignatureKind.Call);
        member.signatures = signatures.length;
        const literals = literalStringOverloads(signatures);
        if (literals.length) member.literalStringOverloads = literals;
      }
      members.push(member);
    }
    return members;
  }

  return checker
    .getExportsOfModule(symbol)
    .filter((type) => type.flags & ts.SymbolFlags.Type)
    .map((type) => ({
      typeName: type.getName(),
      members: membersOf(checker.getDeclaredTypeOfSymbol(type)),
    }))
    .sort((left, right) => left.typeName.localeCompare(right.typeName));
}
