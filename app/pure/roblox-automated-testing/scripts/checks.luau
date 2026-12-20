-- Synchronous Luau assertions. An empty suite or any failed case fails the run.
return function(cases: {[string]: () -> ()})
    local names = {}
    for name, fn in pairs(cases) do
        assert(type(name) == "string" and #name > 0 and type(fn) == "function", "Invalid case")
        table.insert(names, name)
    end
    assert(#names > 0, "Empty test suite")
    table.sort(names)
    local failures = {}
    for _, name in ipairs(names) do
        local ok, detail = pcall(cases[name])
        if ok and detail ~= false then
            print("PASS", name)
        else
            table.insert(failures, name .. ": " .. tostring(detail))
        end
    end
    assert(#failures == 0, table.concat(failures, "\n"))
    return #names
end
