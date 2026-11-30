
function shuffleArray(array) {
    for (var i = array.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
}

// Two-letter initials used as a graceful fallback when a photo is missing or fails to load.
function member_initials(name) {
    if (!name) return '';
    return name.trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
}

// Photo block with an initials placeholder behind the image.
// The placeholder shows until the image loads, and re-appears if the image errors.
function member_photo(value, phClass) {
    var ini = '<span class="ini">' + member_initials(value.name) + '</span>';
    if (value.photo != null) {
        return '<span class="' + phClass + '">' + ini +
            '<img src="' + value.photo + '" alt="' + value.name + '" loading="lazy" ' +
            'onload="this.previousElementSibling.style.display=\'none\'" ' +
            'onerror="this.style.display=\'none\';this.previousElementSibling.style.display=\'flex\'"></span>';
    }
    return '<span class="' + phClass + '">' + ini + '</span>';
}


// Everyone currently in the group is shown in one grid. Category only decides
// the order -- faculty, then postdocs and visitors, then Ph.D., then masters and
// undergraduates -- and each card states its own role, so no headings are needed.
var MEMBER_ORDER = [
    ['Professor', 'Associate Professor', 'Assistant Professor'],
    ['Postdoc', 'Research Engineer', 'Visiting Scholar'],
    ['PhD', 'Visiting PhD'],
    ['Masters', 'Undergraduate']
];

function member_rank(position) {
    for (var i = 0; i < MEMBER_ORDER.length; i++) {
        if (MEMBER_ORDER[i].indexOf(position) !== -1) { return i; }
    }
    return MEMBER_ORDER.length;   // anything unrecognised sorts last
}

// members.json stores terse positions; spell them out now that they carry the grouping.
var MEMBER_ROLE_LABELS = {
    'PhD': 'Ph.D. Student',
    'Visiting PhD': 'Visiting Ph.D. Student',
    'Masters': 'Masters Student'
};

function member_role_label(position) {
    return MEMBER_ROLE_LABELS[position] || position || '';
}

function member_sort_key(name) {
    var parts = (name || '').trim().split(/\s+/);
    return (parts[parts.length - 1] || '').toLowerCase();
}

function render_member(elements) {

    var entries = [];

    $.each(elements, function (index, value) {
        if (value.current === false) { return; }

        // Name (linked to homepage when available)
        var name_html = value.homepage != null
            ? '<a href="' + value.homepage + '" title="Visit homepage">' + value.name + '</a>'
            : value.name;

        // Role line: position, optional co-advisor
        var role_html = member_role_label(value.position);
        if (value.coadvisor != null) {
            role_html += ', w/ <a href="' + value.coadvisor_homepage + '">' + value.coadvisor + '</a>';
        }

        // Research interest (shown for students/visitors who have one)
        var interest_html = '';
        if (value.interest != null) {
            interest_html = '<div class="it">' + value.interest + '</div>';
        }

        // Fellowship / status tag
        var tag_html = '';
        if (value.fellow != null && value.name !== 'Young-Jun Lee' && value.name !== 'Seungyeon Jwa') {
            tag_html = '<span class="tg">' + value.fellow + '</span>';
        }

        var photo_block = member_photo(value, 'ph');
        var shot = value.homepage != null
            ? '<a class="shot" href="' + value.homepage + '">' + photo_block + '</a>'
            : photo_block;

        var card = '<div class="pc">' +
            shot +
            '<div class="nm">' + name_html + '</div>' +
            '<div class="rl">' + role_html + '</div>' +
            interest_html +
            tag_html +
            '</div>';

        entries.push({
            rank: member_rank(value.position),
            key: member_sort_key(value.name),
            card: card
        });
    });

    // Category decides the blocks; last name orders people inside each block.
    entries.sort(function (a, b) {
        if (a.rank !== b.rank) { return a.rank - b.rank; }
        return a.key < b.key ? -1 : (a.key > b.key ? 1 : 0);
    });

    if (entries.length > 0) {
        $('#members_current').append(entries.map(function (e) { return e.card; }).join(''));
    }
}


function render_alumni(elements, filter = null) {

    var counter = 0;
    var filter_second = null;

    var myArry = (filter || '').split('_');
    if (myArry.length > 1) { filter_second = myArry[1]; }

    var feat_cards = [];   // doctoral alumni
    var list_cells = [];   // masters / undergraduate alumni

    $.each(elements, function (index, value) {

        if (filter != null) {
            if (filter === 'alumni' || filter === 'alumni_phd' || filter === 'alumni_masters' || filter === 'alumni_undergraduate' || filter === 'alumni_mastersundergraduate') {
                if (value.current === true) { return; }
                // An entry can name its list with "alumni_group" ('phd' or
                // 'mastersundergraduate'); otherwise its position decides.
                var group = value.alumni_group != null ? value.alumni_group
                    : (value.position === 'Masters' || value.position === 'Undergraduate') ? 'mastersundergraduate'
                    : /phd|postdoc|visiting/.test(String(value.position || '').toLowerCase()) ? 'phd'
                    : null;
                if (filter === 'alumni_mastersundergraduate') {
                    if (group !== 'mastersundergraduate') { return; }
                } else if (filter === 'alumni_phd') {
                    // Ph.D., postdoc, and visiting alumni
                    if (group !== 'phd') { return; }
                } else if (filter_second != null && value.position != null) {
                    if (!value.position.toString().toLowerCase().includes(filter_second)) { return; }
                }
            }
        }
        counter += 1;

        var name_html = value.homepage != null
            ? '<a href="' + value.homepage + '">' + value.name + '</a>'
            : value.name;

        // Doctoral alumni: featured card with portrait, next role, and a note.
        if (filter === 'alumni_phd') {
            var next_html = '';
            if (value.next_position != null) {
                next_html = '<div class="nx">' + value.next_position + '</div>';
            }
            var note_html = '';
            if (value.note != null) {
                note_html = '<div class="nt">' + value.note + '</div>';
            } else if (value.position != null && value.position !== 'PhD') {
                note_html = '<div class="nt">' + value.position + (value.year != null ? ', ' + value.year : '') + '</div>';
            } else if (value.description != null) {
                note_html = '<div class="nt">' + value.description + '</div>';
            }

            feat_cards.push(
                '<div class="af">' +
                    member_photo(value, 'ph') +
                    '<div>' +
                        '<div class="nm">' + name_html + '</div>' +
                        next_html +
                        note_html +
                    '</div>' +
                '</div>'
            );
        }
        // Masters & undergraduate alumni: compact cell.
        else {
            var nx = (value.next_position != null && value.next_position !== '')
                ? '<br><span class="nx">' + value.next_position + '</span>'
                : '';
            var yr = value.year != null ? ' <span class="yr">' + value.year + '</span>' : '';
            list_cells.push({
                year: value.year != null ? Number(value.year) : null,
                order: list_cells.length,
                cell: '<div class="acell">' + name_html + yr + nx + '</div>'
            });
        }
    });

    if (counter > 0) {
        var div_tag = 'members' + (filter != null ? '_' + filter : '');
        if (filter === 'alumni_phd') {
            $('#' + div_tag).append(feat_cards.join(''));
        } else {
            // Most recent graduates first; people with no year recorded go last.
            list_cells.sort(function (a, b) {
                if (a.year !== b.year) {
                    if (a.year == null) { return 1; }
                    if (b.year == null) { return -1; }
                    return b.year - a.year;
                }
                return a.order - b.order;
            });
            $('#' + div_tag).append(list_cells.map(function (c) { return c.cell; }).join(''));
        }
    }
}
