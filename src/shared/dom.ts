import { _injector, _scope } from "../injection-tokens.ts";
import { ALIASED_ATTR } from "./constants.ts";
import {
  arrayFrom,
  assign,
  deleteProperty,
  directiveNormalize,
  hasOwn,
  isArray,
  isDefined,
  isInstanceOf,
  isNullOrUndefined,
  isString,
  snakeCase,
  uppercase,
  assertInvariantDefined,
} from "./utils.ts";
import { NodeType } from "./node.ts";
import type { ExpandoStore } from "../interface.ts";

/**
 * Key for storing isolate scope data attached to an element.
 */
const ISOLATE_SCOPE_KEY = "$isolateScope";

const ANIMATION_RUNNER_STORAGE_KEY = "$$animationRunner";

export const FUTURE_PARENT_ELEMENT_KEY = "$$futureParentElement";

const NG_ANIMATE_ATTR_NAME = "data-ng-animate";

const HTML_PARSE_CACHE_MAX_SIZE = 256;

let expandoCache = new WeakMap<object, ExpandoStore>();

let cacheSize = 0;

const transcludedHostElements = new WeakMap<Node, Element>();

const transcludedHostSubtrees = new WeakSet<Node>();

const htmlParseCache = new Map<string, DocumentFragment>();

type ExpandoOwner = Node | Window;

export const Cache = {
  get size() {
    return cacheSize;
  },
  clear() {
    expandoCache = new WeakMap<object, ExpandoStore>();
    cacheSize = 0;
  },
};

/**
 * Key for storing scope data attached to an element.
 */
const SCOPE_KEY = _scope;

const DASH_LOWERCASE_REGEXP = /-([a-z])/g;

const UNDERSCORE_LOWERCASE_REGEXP = /_([a-z])/g;

const SIMPLE_ATTR_NAME = /^\w/;

// Table parts need to be wrapped with `<table>` or they're
// stripped to their contents when put in a div.
// XHTML parsers do not magically insert elements in the
// same way that tag soup parsers do, so we cannot shorten
// this by omitting <tbody> or other required elements.
/**
 * Map of HTML elements to their required wrapper elements.
 */
const wrapMap: Record<string, string[]> = {
  thead: ["table"],
  col: ["colgroup", "table"],
  tr: ["tbody", "table"],
  td: ["tr", "tbody", "table"],
};

wrapMap.tbody =
  wrapMap.tfoot =
  wrapMap.colgroup =
  wrapMap.caption =
    wrapMap.thead;
wrapMap.th = wrapMap.td;

/**
 * HTML attributes whose presence alone represents a truthy value.
 */
export const BOOLEAN_ATTR = [
  "multiple",
  "selected",
  "checked",
  "disabled",
  "readonly",
  "required",
  "open",
];

const BOOLEAN_ATTR_SET = new Set(BOOLEAN_ATTR);

/** Element names that support HTML boolean attributes. */
const BOOLEAN_ELEMENTS = [
  "INPUT",
  "SELECT",
  "OPTION",
  "TEXTAREA",
  "BUTTON",
  "FORM",
  "DETAILS",
];

const BOOLEAN_ELEMENTS_SET = new Set(BOOLEAN_ELEMENTS);

///////////////////////////////////////////////////////////////////
////////////        HELPER FUNCTIONS      /////////////////////////
///////////////////////////////////////////////////////////////////

function fnCamelCaseReplace(_all: string, letter: string): string {
  return uppercase(letter);
}

/**
 * Converts kebab-case to camelCase.
 * @param name - Name to normalize.
 * @returns The camel-cased name.
 */
export function kebabToCamel(name: string): string {
  return name.replace(DASH_LOWERCASE_REGEXP, fnCamelCaseReplace);
}

/**
 * Converts snake_case to camelCase.
 *
 * @param name - Name to normalize.
 * @returns The camel-cased name.
 */
export function snakeToCamel(name: string): string {
  return name.replace(UNDERSCORE_LOWERCASE_REGEXP, fnCamelCaseReplace);
}

export function createDocumentFragment(): DocumentFragment {
  return document.createDocumentFragment();
}

/**
 * Removes expando-backed data from an element.
 *
 * @param element - The element whose stored data should be updated.
 * @param [name] - Optional data key to remove. When omitted, all stored expando data is cleared.
 */
export function removeElementData(element: ExpandoOwner, name?: string): void {
  const expandoStore = expandoCache.get(element);

  if (expandoStore) {
    if (name) {
      deleteProperty(expandoStore, name);
    } else {
      for (const key in expandoStore) {
        if (hasOwn(expandoStore, key)) {
          deleteProperty(expandoStore, key);
        }
      }
    }

    removeIfEmptyData(element);
  }
}

/**
 * Stores data associated with an element inside the expando property of the DOM element.
 *
 * @param element - The element whose expando store should be read or created.
 * @param createIfNecessary - When `true`, creates the expando store if it does not exist.
 * @returns The existing or newly created expando store, or `undefined` when none exists and creation is disabled.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Glossary/Expando MDN Glossary: Expando}
 */
function getExpando(
  element: ExpandoOwner,
  createIfNecessary: true,
): ExpandoStore;
function getExpando(
  element: ExpandoOwner,
  createIfNecessary?: false,
): ExpandoStore | undefined;
function getExpando(
  element: ExpandoOwner,
  createIfNecessary = false,
): ExpandoStore | undefined {
  let expandoStore = expandoCache.get(element);

  if (createIfNecessary && !expandoStore) {
    expandoStore = {};
    expandoCache.set(element, expandoStore);
    cacheSize++;
  }

  return expandoStore;
}

/**
 * Checks if the string contains HTML tags or entities.
 * @returns `true` when the string is plain text, otherwise `false`.
 */
export function isTextNode(html: string): boolean {
  return !/<|&#?\w+;/.test(html);
}

/** Returns `true` when a node can hold expando-backed cache data. */
function elementAcceptsData(node: Element | Node | Window): boolean {
  const nodeType = Reflect.get(node, "nodeType") as unknown;

  // The window object can accept data but has no nodeType
  // Otherwise we are only interested in elements (1) and documents (9)
  switch (nodeType) {
    case NodeType._ELEMENT_NODE:
    case NodeType._DOCUMENT_NODE:
    case NodeType._COMMENT_NODE:
    case undefined: // window.object
      return true;
    default:
      return false;
  }
}

const elementDisposers = new WeakMap<Element, Set<() => void>>();

/** Registers cleanup that runs when an element is deallocated. */
export function addElementDisposer(
  element: Element,
  disposer: () => void,
): () => void {
  let disposers = elementDisposers.get(element);

  if (!disposers) {
    disposers = new Set();
    elementDisposers.set(element, disposers);
  }

  disposers.add(disposer);

  return () => {
    disposers.delete(disposer);

    if (disposers.size === 0) elementDisposers.delete(element);
  };
}

/** Deallocates cached data for an element and its descendant tree. */
export function dealoc(
  element:
    | Element
    | Document
    | Element[]
    | NodeListOf<Element>
    | HTMLCollectionOf<Element>
    | null
    | undefined,
  onlyDescendants = false,
): void {
  if (
    !element ||
    typeof element !== "object" ||
    isInstanceOf(element, Comment)
  ) {
    return;
  }

  if (
    isArray(element) ||
    isInstanceOf(element, NodeList) ||
    isInstanceOf(element, HTMLCollection)
  ) {
    const nodes = arrayFrom(element);

    for (let i = 0; i < nodes.length; i++) {
      dealoc(nodes[i], onlyDescendants);
    }

    return;
  } else {
    const singleNode = element;

    const domElement: Element =
      singleNode.nodeType === NodeType._DOCUMENT_NODE
        ? (singleNode as Document).documentElement
        : (singleNode as Element);

    const acceptsData = elementAcceptsData(domElement);

    if (!onlyDescendants && acceptsData) {
      cleanSingleElementData(domElement);
    }

    if (acceptsData) {
      cleanElementData(domElement.querySelectorAll("*"));
    }
  }
  const singleNode = element;

  if (
    singleNode.nodeType !== NodeType._DOCUMENT_NODE &&
    "innerHTML" in (element as Element)
  ) {
    (element as Element).innerHTML = "";
  }
}

/**
 * Removes an element's expando bookkeeping when no cached data remains.
 *
 * @param element - The element whose expando store should be cleaned up.
 */
function removeIfEmptyData(element: ExpandoOwner): void {
  const expandoStore = expandoCache.get(element);

  if (!expandoStore) {
    return;
  }

  for (const key in expandoStore) {
    if (hasOwn(expandoStore, key)) {
      return;
    }
  }

  expandoCache.delete(element);
  cacheSize--;
}

/** Returns all expando-backed data associated with an element. */
export function getAllCacheData(
  element: Element,
): Record<string, unknown> | undefined {
  if (!elementAcceptsData(element)) return undefined;

  return getExpando(element, false);
}

/** Adds every property in `data` to an element's expando-backed data. */
export function setAllCacheData(
  element: Element,
  data: Record<string, unknown>,
): void {
  if (!elementAcceptsData(element)) return;

  const expandoStore = getExpando(element, true);

  for (const key in data) {
    if (hasOwn(data, key)) {
      expandoStore[kebabToCamel(key)] = data[key];
    }
  }
}

/**
 * Sets cache data for a given element.
 *
 * Walks up to the parent element when called on a node that cannot store expando data directly.
 *
 * @param element - The DOM element or node to set data on.
 * @param key - The cache key to store.
 * @param [value] - The value to store.
 */
export function setCacheData(
  element: Element | Node,
  key: string,
  value?: unknown,
): void {
  if (
    element.nodeType === NodeType._ELEMENT_NODE ||
    elementAcceptsData(element)
  ) {
    const expandoStore = getExpando(element, true);

    assertInvariantDefined(expandoStore)[kebabToCamel(key)] = value;
  } else {
    if (element.parentElement) {
      // TODO: check should occur perhaps prior at compilation level that this is a valid element
      setCacheData(element.parentElement, key, value);
    }
  }
}

/**
 * Gets cache data for a given element.
 *
 * @param element - The DOM element to get data from.
 * @param [key] - The key (as a string) to retrieve.
 * @returns The stored value for the key, or `undefined` if no matching data exists.
 */
export function getCacheData(element: Element, key?: string): unknown {
  if (elementAcceptsData(element)) {
    const expandoStore = getExpando(element, false); // Don't create if it doesn't exist

    if (!key) {
      return undefined;
    }

    return expandoStore?.[kebabToCamel(key)];
  }

  return undefined;
}

/** Stores the original element that was replaced by an element-transclusion anchor. */
export function setTranscludedHostElement(
  anchor: Node,
  hostElement: Element,
): void {
  transcludedHostElements.set(anchor, hostElement);

  let node: Node | null = anchor;

  while (node) {
    transcludedHostSubtrees.add(node);
    node = node.parentNode;
  }
}

/** Returns the original element replaced by an element-transclusion anchor. */
export function getTranscludedHostElement(anchor: Node): Element | undefined {
  return transcludedHostElements.get(anchor);
}

/** Returns whether a node tree contains element-transclusion host metadata. */
export function hasTranscludedHostElements(node: Node): boolean {
  return transcludedHostSubtrees.has(node);
}

/** Copies element-transclusion host metadata from an original node tree to its clone. */
export function cloneTranscludedHostElements(source: Node, clone: Node): void {
  if (!transcludedHostSubtrees.has(source)) return;

  transcludedHostSubtrees.add(clone);

  const hostElement = transcludedHostElements.get(source);

  if (hostElement instanceof Element) {
    transcludedHostElements.set(clone, hostElement);
  }

  const sourceChildren = source.childNodes;
  const cloneChildren = clone.childNodes;

  for (let i = 0; i < sourceChildren.length; i++) {
    const sourceChild = sourceChildren[i];
    const cloneChild =
      i < cloneChildren.length
        ? (cloneChildren[i] as Node | undefined)
        : undefined;

    if (cloneChild) {
      cloneTranscludedHostElements(sourceChild, cloneChild);
    }
  }
}

/** Returns the element itself, or the original host for an element-transclusion anchor. */
export function getDirectiveHostElement(
  node: Element | Node | null | undefined,
): Element | null {
  if (!node) return null;

  if (node instanceof Element) return node;

  const hostElement = transcludedHostElements.get(node);

  return hostElement instanceof Element ? hostElement : null;
}

/**
 * Deletes cache data for a given element for a particular key.
 *
 * @param element - The DOM element to delete data from.
 * @param key - The key (as a string) to delete.
 */
export function deleteCacheData(element: Element, key?: string): void {
  if (!key) return;

  if (elementAcceptsData(element)) {
    const expandoStore = getExpando(element, false); // Don't create if it doesn't exist

    if (expandoStore && hasOwn(expandoStore, kebabToCamel(key))) {
      deleteProperty(expandoStore, kebabToCamel(key));
      removeIfEmptyData(element);
    }
  }
}
/**
 * Gets the scope attached directly to an element.
 *
 * @param element - The DOM element to get data from.
 * @returns The scope stored on the element, or `undefined` when none is attached.
 */
export function getScope(element: Element): ng.Scope | undefined {
  return getCacheData(element, SCOPE_KEY) as ng.Scope | undefined;
}

/**
 * Sets the scope attached to a given element.
 *
 * @param element - The DOM element to set data on.
 * @param scope - The scope to attach to this element.
 */
export function setScope(
  element: Element | Node | ChildNode,
  scope: ng.Scope,
  cacheKey?: string,
  cacheValue?: unknown,
): void {
  if (element.nodeType === NodeType._ELEMENT_NODE) {
    const expandoStore = getExpando(element as Element, true);

    assertInvariantDefined(expandoStore)[SCOPE_KEY] = scope;

    if (cacheKey) {
      expandoStore[cacheKey] = cacheValue;
    }

    return;
  }

  setCacheData(element, SCOPE_KEY, scope);

  if (cacheKey) {
    setCacheData(element, cacheKey, cacheValue);
  }
}

/**
 * Sets the isolate scope attached to a given element.
 *
 * @param element - The DOM element to set data on.
 * @param scope - The isolate scope to attach to this element.
 */
export function setIsolateScope(element: Element, scope: ng.Scope): void {
  const expandoStore = getExpando(element, true);

  assertInvariantDefined(expandoStore)[ISOLATE_SCOPE_KEY] = scope;
}

/**
 * Gets the controller instance for a given element.
 *
 * Defaults to `"ngControllerController"` when no controller name is provided.
 *
 * @param element - The DOM element to get data from.
 * @param [name] - Controller name.
 * @returns The nearest inherited controller instance if found.
 */
export function getController(
  element: Element,
  name?: string,
): ng.Scope | undefined {
  return getInheritedData(element, `$${name ?? "ngController"}Controller`) as
    | ng.Scope
    | undefined;
}

/**
 * Walk up the DOM tree (including Shadow DOM) to get inherited data.
 *
 * @param element - The starting element (or document/document fragment).
 * @param name - The data key to look up.
 * @returns The first matching inherited value from the element tree, or `undefined` if none is found.
 */
export function getInheritedData(element: Node, name: string): unknown {
  // if element is the document object work with the html element instead
  if (element.nodeType === NodeType._DOCUMENT_NODE) {
    element = (element as Document).documentElement;
  }

  let value: unknown;

  let current: Node = element;

  for (;;) {
    value = getCacheData(current as Element, name);

    if (isDefined(value)) return value;

    let next: Node | null = current.parentNode;

    if (!next && current.nodeType === NodeType._DOCUMENT_FRAGMENT_NODE) {
      next = (current as ShadowRoot).host;
    }

    // Stop the loop when next is falsy, instead of assigning null
    if (!next) break;

    current = next;
  }

  return undefined;
}

/** Removes an element from the DOM and optionally preserves its cached data. */
export function removeElement(element: Element, keepData = false): void {
  if (!keepData) {
    dealoc(element);
  }
  const parent = element.parentNode;

  if (parent) parent.removeChild(element);
}

const parser = new DOMParser();

/**
 * Extracts the starting tag from an HTML string or DOM element.
 *
 * @param elementOrStr - The HTML string or DOM element to process.
 * @returns The normalized opening tag or equivalent textual representation for the input.
 */
export function startingTag(elementOrStr: string | Element | Node): string {
  let clone: Node;

  if (isString(elementOrStr)) {
    const doc = parser.parseFromString(elementOrStr, "text/html");

    const { firstChild } = doc.body;

    if (!firstChild) return ""; // empty string for empty input

    clone = firstChild.cloneNode(true);
  } else if (
    isInstanceOf(elementOrStr, Element) ||
    isInstanceOf(elementOrStr, Node)
  ) {
    clone = elementOrStr.cloneNode(true);
  } else {
    throw new Error("Input must be an HTML string or a DOM element.");
  }

  while (clone.firstChild) {
    clone.removeChild(clone.firstChild);
  }

  const divWrapper = document.createElement("div");

  divWrapper.appendChild(clone);
  const elemHtml = divWrapper.innerHTML;

  try {
    if (clone.nodeType === NodeType._TEXT_NODE) {
      return elemHtml.toLowerCase();
    } else if (clone.nodeType === NodeType._COMMENT_NODE) {
      return `<!--${(clone as Comment).data.trim()}-->`;
    } else {
      const match = /^(<[^>]+>)/.exec(elemHtml);

      if (match) {
        return match[1].replace(/^<([\w-]+)/, (_match, nodeName: string) => {
          return `<${nodeName.toLowerCase()}`;
        });
      }
    }
  } catch {
    return elemHtml.toLowerCase();
  }

  return elemHtml.toLowerCase();
}

/**
 * Returns the DOM siblings between the first and last node in the given array.
 *
 * @returns The contiguous DOM block spanning from the first node to the last node.
 */
export function getBlockNodes(nodes: Node[]): Node[] {
  let [node] = nodes;

  const endNode = nodes[nodes.length - 1];

  let blockNodes: Node[] | undefined;

  for (let i = 1; node !== endNode; i++) {
    const next = node.nextSibling;

    if (!next) break; // stop if no next sibling

    node = next;

    if (blockNodes || nodes[i] !== node) {
      // use element to avoid circular dependency
      blockNodes ??= Array.prototype.slice.call(nodes, 0, i) as Node[];
      blockNodes.push(node);
    }
  }

  return blockNodes ?? nodes;
}

/**
 * Gets the name of a boolean attribute if it exists on a given element.
 *
 * @param element - The DOM element to check.
 * @param name - The name of the attribute.
 * @returns The normalized boolean attribute name, or `false` when the attribute is not boolean for the element.
 */
export function getBooleanAttrName(
  element: Element,
  name: string,
): string | false {
  const normalizedName = name.toLowerCase();

  const isBooleanAttr = BOOLEAN_ATTR_SET.has(normalizedName);

  return isBooleanAttr && BOOLEAN_ELEMENTS_SET.has(element.nodeName)
    ? normalizedName
    : false;
}

/**
 * Reads an element attribute by normalized directive-style name.
 *
 * This mirrors compile-time attribute normalization, but reads the live element
 * so callers see attribute aliases such as `data-*` and later DOM updates.
 */
export function getNormalizedAttr(
  element: Element | Node | null | undefined,
  normalizedName: string,
): string | undefined {
  const attrElement =
    element instanceof Element
      ? element
      : element
        ? getTranscludedHostElement(element)
        : undefined;

  if (!(attrElement instanceof Element)) return undefined;

  const expected = directiveNormalize(normalizedName);

  for (let index = 0; index < attrElement.attributes.length; index += 1) {
    const attr = attrElement.attributes[index];

    if (directiveNormalize(attr.name) === expected) {
      return attr.value;
    }
  }

  return undefined;
}

/** Returns the actual DOM attribute name for a normalized directive-style name. */
export function getNormalizedAttrName(
  element: Element | Node | null | undefined,
  normalizedName: string,
): string | undefined {
  const attrElement =
    element instanceof Element
      ? element
      : element
        ? getTranscludedHostElement(element)
        : undefined;

  if (!(attrElement instanceof Element)) return undefined;

  const expected = directiveNormalize(normalizedName);

  for (let index = 0; index < attrElement.attributes.length; index += 1) {
    const attr = attrElement.attributes[index];

    if (directiveNormalize(attr.name) === expected) {
      return attr.name;
    }
  }

  return undefined;
}

/** Returns whether an element has an attribute matching a normalized name. */
export function hasNormalizedAttr(
  element: Element | Node | null | undefined,
  normalizedName: string,
): boolean {
  return getNormalizedAttr(element, normalizedName) !== undefined;
}

export type NormalizedAttributeSetValue = string | boolean | null | undefined;

export interface SetNormalizedAttrOptions {
  writeAttr?: boolean;
  attrName?: string;
}

export interface SetNormalizedAttrResult {
  element: Element;
  normalizedName: string;
  observerName: string;
  attrName: string | undefined;
  observedValue: string | undefined;
}

function setSpecialAttr(
  element: Element,
  attrName: string,
  value: string | null | undefined,
): void {
  const attribute = document.createAttribute(attrName);

  attribute.value = value ?? "";
  element.setAttributeNode(attribute);
}

/** Writes an element attribute by normalized directive-style name. */
export function setNormalizedAttr(
  element: Element | Node | null | undefined,
  normalizedName: string,
  value: NormalizedAttributeSetValue,
  options?: SetNormalizedAttrOptions,
): SetNormalizedAttrResult | undefined {
  const targetElement = getDirectiveHostElement(element);

  if (!targetElement) return undefined;

  const normalized = directiveNormalize(normalizedName);
  const observerName = hasOwn(ALIASED_ATTR, normalized)
    ? ALIASED_ATTR[normalized]
    : normalized;
  const booleanName = getBooleanAttrName(targetElement, observerName);
  let attrName = options?.attrName;

  if (booleanName) {
    (targetElement as unknown as Record<string, unknown>)[observerName] = value;
    attrName = booleanName;
  } else {
    attrName ??= snakeCase(normalized, "-");
  }

  if (options?.writeAttr === false || !attrName) {
    return {
      element: targetElement,
      normalizedName: normalized,
      observerName,
      attrName,
      observedValue: isNullOrUndefined(value) ? undefined : String(value),
    };
  }

  if (isNullOrUndefined(value)) {
    targetElement.removeAttribute(attrName);
  } else if (SIMPLE_ATTR_NAME.test(attrName)) {
    if (booleanName && value === false) {
      targetElement.removeAttribute(attrName);
    } else if (booleanName) {
      targetElement.toggleAttribute(attrName, value as boolean);
    } else {
      targetElement.setAttribute(attrName, value as string);
    }
  } else {
    setSpecialAttr(targetElement, attrName, value as string | null);
  }

  return {
    element: targetElement,
    normalizedName: normalized,
    observerName,
    attrName,
    observedValue: targetElement.getAttribute(attrName) ?? undefined,
  };
}

function cleanSingleElementData(node: Element): void {
  const disposers = elementDisposers.get(node);

  if (disposers) {
    elementDisposers.delete(node);

    for (const dispose of disposers) dispose();
  }

  if (
    node.hasAttribute(NG_ANIMATE_ATTR_NAME) ||
    getCacheData(node, ANIMATION_RUNNER_STORAGE_KEY) !== undefined
  ) {
    node.dispatchEvent(new Event("$destroy"));
  }
  removeElementData(node);
}

/** Removes cached data for each element in a node collection. */
function cleanElementData(nodes: NodeListOf<Element> | Element[]): void {
  for (let i = 0, ii = nodes.length; i < ii; i++) {
    cleanSingleElementData(nodes[i]);
  }
}

/** Returns the nearest injector service found while walking up the element tree. */
export function getInjector(element: Element): ng.InjectorService {
  const injector = getInheritedData(element, _injector);

  if (!injector) {
    throw new Error("No AngularTS injector is attached to this element.");
  }

  return injector as ng.InjectorService;
}

/**
 * Parses an HTML string into a detached `DocumentFragment`.
 *
 * @param htmlString - Markup to parse.
 * @returns The parsed fragment.
 */
function parseHTMLPrototype(htmlString: string): DocumentFragment {
  const template = document.createElement("template");

  template.innerHTML = htmlString.trim();

  return template.content;
}

function cacheParsedHTML(htmlString: string): DocumentFragment {
  let parsed = htmlParseCache.get(htmlString);

  if (parsed) {
    return parsed;
  }

  parsed = parseHTMLPrototype(htmlString);

  htmlParseCache.set(htmlString, parsed);

  if (htmlParseCache.size > HTML_PARSE_CACHE_MAX_SIZE) {
    const oldestKey = htmlParseCache.keys().next().value;

    if (oldestKey !== undefined) {
      htmlParseCache.delete(oldestKey);
    }
  }

  return parsed;
}

function parseHTML(htmlString: string): DocumentFragment {
  return cacheParsedHTML(htmlString).cloneNode(true) as DocumentFragment;
}

/**
 * Creates a single DOM element from an HTML string.
 * The markup must contain exactly one root node.
 *
 * @param htmlString - Markup to parse.
 * @returns The single root element parsed from the markup.
 */
export function createElementFromHTML(htmlString: string): Element {
  const content = parseHTML(htmlString);

  return content.firstChild as Element;
}

/**
 * Creates a node list from an HTML fragment string.
 *
 * @param htmlString - Markup to parse.
 * @returns The child nodes parsed from the markup fragment.
 */
export function createNodelistFromHTML(
  htmlString: string,
): NodeListOf<ChildNode> {
  return parseHTML(htmlString).childNodes;
}

/** Removes all children from an element and clears cache data for the removed subtree. */
export function emptyElement(element: Element): void {
  dealoc(element, true);
  switch (element.nodeType) {
    case NodeType._ELEMENT_NODE:
    case NodeType._DOCUMENT_NODE:
    case NodeType._DOCUMENT_FRAGMENT_NODE:
      element.replaceChildren();
      break;
  }
}

/**
 * Inserts a DOM element relative to a parent and optional sibling anchor.
 * When `afterElement` is present and still attached, insertion happens after that node.
 * Otherwise the element is prepended to `parentElement`.
 */
export function domInsert(
  element: HTMLElement | Element,
  parentElement: ParentNode,
  afterElement?: ChildNode | Element | null,
): void {
  // if for some reason the previous element was removed
  // from the dom sometime before this code runs then let's
  // just stick to using the parent element as the anchor
  if (afterElement) {
    const afterNode = extractElementNode(afterElement);

    if (afterNode && !afterNode.parentNode && !afterNode.previousSibling) {
      afterElement = null;
    }
  }

  if (afterElement) {
    afterElement.after(element);
  } else {
    parentElement.prepend(element);
  }
}

/**
 * Inserts a DOM element while temporarily hiding it to avoid visual flicker.
 *
 * @param element - The element to insert.
 * @param parent - The parent element that receives the node.
 * @param [after] - Optional sibling after which the node should be inserted.
 */
export function animatedomInsert(
  element: HTMLElement,
  parent: HTMLElement,
  after?: ChildNode | null,
): void {
  const originalVisibility = element.style.visibility;

  const originalPosition = element.style.position;

  const originalPointerEvents = element.style.pointerEvents;

  assign(element.style, {
    visibility: "hidden",
    position: "absolute",
    pointerEvents: "none",
  });

  domInsert(element, parent, after);

  requestAnimationFrame(() => {
    element.style.visibility = originalVisibility;
    element.style.position = originalPosition;
    element.style.pointerEvents = originalPointerEvents;
  });
}

/**
 * Returns the base href of the current document.
 *
 * @returns The normalized base href path, or an empty string when no `<base>` is present.
 */
export function getBaseHref(): string {
  const href = document.querySelector("base")?.getAttribute("href");

  return href ? href.replace(/^(https?:)?\/\/[^/]*/, "") : "";
}

/**
 * Returns the first element node from a node list, or the node itself when a single node is passed.
 *
 * @returns The extracted element node, the original node, or `undefined` when no element node exists.
 */
export function extractElementNode(
  element: NodeList | Node | null | undefined,
): Node | undefined {
  if (!element || !isArray(element)) return element as Node | undefined;

  const nodeList = element as NodeListOf<Node>;

  for (let i = 0; i < nodeList.length; i++) {
    const elm = nodeList[i];

    if (elm.nodeType === NodeType._ELEMENT_NODE) {
      return elm;
    }
  }

  return undefined;
}
