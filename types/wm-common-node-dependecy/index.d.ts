declare module 'wm-common-node-dependecy' {
	class custom_tree {
	  get getValue(): any;
	  set setValue(_value: any);
	  get getChildren(): Array<custom_tree>;
	  set setChildren(_children: Array<custom_tree>);
	  get isOperator(): boolean;
	}
	function toList(expression: string): string[];
	function toTree(expression: string): custom_tree;
	function toSort(expression: string): custom_tree;
  }