#!/bin/bash
# Directory Tree Analyzer with Recursive Nested Array Processing

# Global tree registry: maps a node name to the name of its node array
declare -A TREE

# TODO: Implement build_tree function
# Usage: build_tree parent children...
# Child formats: file:NAME:SIZE   dir:NAME:0   dir:NAME:CHILD1+CHILD2+...
# Creates the parent as a directory if it does not exist yet
build_tree() {
    local parent="$1"
    shift
    # Your implementation here
}

# TODO: Implement count_nodes function
# Prints the total count of all nodes in the subtree
count_nodes() {
    local node="$1"
    # Your implementation here
}

# TODO: Implement count_files function
# Prints the count of files only in the subtree
count_files() {
    local node="$1"
    # Your implementation here
}

# TODO: Implement count_dirs function
# Prints the count of directories only in the subtree
count_dirs() {
    local node="$1"
    # Your implementation here
}

# TODO: Implement total_size function
# Prints the sum of all file sizes in the subtree
total_size() {
    local node="$1"
    # Your implementation here
}

# TODO: Implement max_depth function
# Prints the maximum depth of the subtree (a node without children = 1)
max_depth() {
    local node="$1"
    # Your implementation here
}

# TODO: Implement find_by_name function
# Prints all node names matching the glob pattern
find_by_name() {
    local pattern="$1"
    local node="$2"
    # Your implementation here
}

# TODO: Implement find_by_size function
# op is "+" (greater than), "-" (less than) or "=" (equal). Files only.
find_by_size() {
    local op="$1"
    local size="$2"
    local node="$3"
    # Your implementation here
}

# TODO: Implement list_by_depth function
# Prints all nodes at exactly that depth level (the starting node = 1)
list_by_depth() {
    local target_depth="$1"
    local node="$2"
    local current_depth="${3:-1}"
    # Your implementation here
}

# TODO: Implement compute_checksum function
# Prints the sum of (character codes of the name * size) for all files
compute_checksum() {
    local node="$1"
    # Your implementation here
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
