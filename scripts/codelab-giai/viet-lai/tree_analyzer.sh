#!/bin/bash
# Directory Tree Analyzer with Recursive Nested Array Processing

# Global tree registry: maps a node name to the name of its node array
declare -A TREE
NODE_COUNT=0

# new_node NAME TYPE SIZE: one associative array per node, registered in TREE.
# A node that already exists keeps its children.
new_node() {
    [[ -n "${TREE[$1]}" ]] && return
    local array="NODE_$(( ++NODE_COUNT ))"
    declare -gA "$array"
    local -n ref="$array"
    ref=([name]="$1" [type]="$2" [size]="$3" [children]="")
    TREE[$1]="$array"
}

# field NODE KEY
field() {
    local -n ref="${TREE[$1]}"
    echo "${ref[$2]}"
}

# Children are kept as one name per line, in the order they were added
add_child() {
    local -n ref="${TREE[$1]}"
    ref[children]+="$2"$'\n'
}

children_of() {
    local -n ref="${TREE[$1]}"
    printf '%s' "${ref[children]}"
}

# build_tree
# Usage: build_tree parent children...
# Child formats: file:NAME:SIZE   dir:NAME:0   dir:NAME:CHILD1+CHILD2+...
# Creates the parent as a directory if it does not exist yet
build_tree() {
    local parent="$1"
    shift
    local spec type name rest child
    [[ -n "${TREE[$parent]}" ]] || new_node "$parent" dir 0
    for spec in "$@"; do
        IFS=: read -r type name rest <<< "$spec"
        if [[ "$type" == file ]]; then
            new_node "$name" file "$rest"
        else
            new_node "$name" dir 0
            if [[ "$rest" != 0 ]]; then
                local names=()
                IFS=+ read -ra names <<< "$rest"
                build_tree "$name" $(printf 'dir:%s:0 ' "${names[@]}")
            fi
        fi
        add_child "$parent" "$name"
    done
}

# count_nodes
# Prints the total count of all nodes in the subtree
count_nodes() {
    local node="$1"
    local total=1 child
    while read -r child; do
        [[ -n "$child" ]] && (( total += $(count_nodes "$child") ))
    done <<< "$(children_of "$node")"
    echo "$total"
}

# count_files
# Prints the count of files only in the subtree
count_files() {
    local node="$1"
    local total=0 child
    [[ "$(field "$node" type)" == file ]] && total=1
    while read -r child; do
        [[ -n "$child" ]] && (( total += $(count_files "$child") ))
    done <<< "$(children_of "$node")"
    echo "$total"
}

# count_dirs
# Prints the count of directories only in the subtree
count_dirs() {
    local node="$1"
    echo $(( $(count_nodes "$node") - $(count_files "$node") ))
}

# total_size
# Prints the sum of all file sizes in the subtree
total_size() {
    local node="$1"
    local total child
    total=$(field "$node" size)
    while read -r child; do
        [[ -n "$child" ]] && (( total += $(total_size "$child") ))
    done <<< "$(children_of "$node")"
    echo "$total"
}

# max_depth
# Prints the maximum depth of the subtree (a node without children = 1)
max_depth() {
    local node="$1"
    local deepest=0 depth child
    while read -r child; do
        [[ -n "$child" ]] || continue
        depth=$(max_depth "$child")
        (( depth > deepest )) && deepest=$depth
    done <<< "$(children_of "$node")"
    echo $(( deepest + 1 ))
}

# find_by_name
# Prints all node names matching the glob pattern
find_by_name() {
    local pattern="$1"
    local node="$2"
    local child
    [[ "$node" == $pattern ]] && echo "$node"
    while read -r child; do
        [[ -n "$child" ]] && find_by_name "$pattern" "$child"
    done <<< "$(children_of "$node")"
}

# find_by_size
# op is "+" (greater than), "-" (less than) or "=" (equal). Files only.
find_by_size() {
    local op="$1"
    local size="$2"
    local node="$3"
    local child actual
    if [[ "$(field "$node" type)" == file ]]; then
        actual=$(field "$node" size)
        case "$op" in
            +) (( actual > size )) && echo "$node" ;;
            -) (( actual < size )) && echo "$node" ;;
            =) (( actual == size )) && echo "$node" ;;
        esac
    fi
    while read -r child; do
        [[ -n "$child" ]] && find_by_size "$op" "$size" "$child"
    done <<< "$(children_of "$node")"
}

# list_by_depth
# Prints all nodes at exactly that depth level (the starting node = 1)
list_by_depth() {
    local target_depth="$1"
    local node="$2"
    local current_depth="${3:-1}"
    local child
    if (( current_depth == target_depth )); then
        echo "$node"
        return
    fi
    while read -r child; do
        [[ -n "$child" ]] && list_by_depth "$target_depth" "$child" $(( current_depth + 1 ))
    done <<< "$(children_of "$node")"
}

# compute_checksum
# Prints the sum of (character codes of the name * size) for all files
compute_checksum() {
    local node="$1"
    local total=0 child i code=0 char
    if [[ "$(field "$node" type)" == file ]]; then
        for (( i = 0; i < ${#node}; i++ )); do
            printf -v char '%d' "'${node:i:1}"
            (( code += char ))
        done
        total=$(( code * $(field "$node" size) ))
    fi
    while read -r child; do
        [[ -n "$child" ]] && (( total += $(compute_checksum "$child") ))
    done <<< "$(children_of "$node")"
    echo "$total"
}

# Main: read operations until the input ends. The tree stays in memory between them.
main() {
    local operation node arg line
    while read -r operation; do
        [[ -z "$operation" ]] && continue
        read -r node
        case "$operation" in
            BUILD)
                local children=()
                while read -r line && [[ -n "$line" ]]; do
                    children+=("$line")
                done
                build_tree "$node" "${children[@]}"
                ;;
            COUNT_NODES) count_nodes "$node" ;;
            COUNT_FILES) count_files "$node" ;;
            COUNT_DIRS)  count_dirs "$node" ;;
            TOTAL_SIZE)  total_size "$node" ;;
            MAX_DEPTH)   max_depth "$node" ;;
            FIND_NAME)   read -r arg; find_by_name "$arg" "$node" ;;
            FIND_SIZE)
                read -r arg
                case "$arg" in
                    +*) find_by_size "+" "${arg#+}" "$node" ;;
                    -*) find_by_size "-" "${arg#-}" "$node" ;;
                    *)  find_by_size "=" "$arg" "$node" ;;
                esac
                ;;
            LIST_DEPTH)  read -r arg; list_by_depth "$arg" "$node" ;;
            CHECKSUM)    compute_checksum "$node" ;;
        esac
    done
}

main
